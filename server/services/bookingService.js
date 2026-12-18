const bookingModel = require("../models/bookingModel");
const packageModel = require("../models/packageModel");
const offerModel = require("../models/offerModel");
const { validateAndApplyOfferService } = require("./offerService");
const { sendBookingEmail } = require("../utils/sendBookingEmail");

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};


const getBookedSeatsForDate = async (packageId, travelDate) => {
    const startOfDay = new Date(travelDate);
    startOfDay.setUTCHours(0, 0, 0, 0);

    const endOfDay = new Date(travelDate);
    endOfDay.setUTCHours(23, 59, 59, 999);

    const result = await bookingModel.aggregate([
        {
            $match: {
                package: packageId,
                bookingStatus: { $ne: "Cancelled" },
                travelDate: { $gte: startOfDay, $lte: endOfDay },
            },
        },
        {
            $group: {
                _id: null,
                bookedSeats: { $sum: "$numberOfTravelers" },
            },
        },
    ]);

    return result[0]?.bookedSeats || 0;
};

const createBookingService = async (userId, data) => {
    const pkg = await packageModel.findById(data.packageId);

    if (!pkg || pkg.isActive === false) {
        throw createError("Selected package is not available", 404);
    }

    const travelers = Number(data.numberOfTravelers);
    if (!Number.isInteger(travelers) || travelers < 1) {
        throw createError("At least 1 traveler is required", 400);
    }
    if (travelers > pkg.maxGroupSize) {
        throw createError(`Maximum ${pkg.maxGroupSize} travelers allowed for this package`, 400);
    }

    // remaining seats for that specific departure date
    const alreadyBooked = await getBookedSeatsForDate(pkg._id, data.travelDate);
    const remainingSeats = Math.max(0, pkg.maxGroupSize - alreadyBooked);

    if (travelers > remainingSeats) {
        throw createError(
            remainingSeats === 0
                ? "This departure date is sold out. Please select another date."
                : `Only ${remainingSeats} ${remainingSeats === 1 ? "seat" : "seats"} left for this date.`,
            409
        );
    }

    // Prevent duplicate submission by the same user
    const tenSecondsAgo = new Date(Date.now() - 10 * 1000);
    const duplicateRecent = await bookingModel.findOne({
        user: userId,
        package: pkg._id,
        travelDate: data.travelDate,
        numberOfTravelers: travelers,
        bookingStatus: { $ne: "Cancelled" },
        createdAt: { $gte: tenSecondsAgo },
    });

    if (duplicateRecent) {
        return duplicateRecent.populate([
            { path: "package", select: "name location duration images price discountedPrice" },
            { path: "offer", select: "title code discountType discountValue maxDiscountAmount" },
        ]);
    }

    // Base price and package discountedPrice
    const basePricePerPerson = Number(pkg.price) || 0;
    const hasPackageDiscount = typeof pkg.discountedPrice === "number" && pkg.discountedPrice > 0 && pkg.discountedPrice < basePricePerPerson;

    const pricePerPerson = hasPackageDiscount ? pkg.discountedPrice : basePricePerPerson;
    const baseAmount = basePricePerPerson * travelers;
    const packageDiscount = (basePricePerPerson - pricePerPerson) * travelers;
    const subTotal = pricePerPerson * travelers;

    // validate & claim coupon slot
    let couponCode = null;
    let couponDiscount = 0;
    let offerId = null;
    let totalAmount = subTotal;

    if (data.couponCode && data.couponCode.trim()) {
        const applied = await validateAndApplyOfferService({
            code: data.couponCode,
            orderAmount: subTotal,
        });

        const now = new Date();
        const claimedOffer = await offerModel.findOneAndUpdate(
            {
                _id: applied.offer._id,
                isActive: true,
                validFrom: { $lte: now },
                validUntil: { $gte: now },
                $or: [
                    { usageLimit: null },
                    { usageLimit: { $exists: false } },
                    { $expr: { $lt: ["$usedCount", "$usageLimit"] } },
                ],
            },
            { $inc: { usedCount: 1 } },
            { new: true }
        );

        if (!claimedOffer) {
            throw createError(`Coupon "${applied.offer.code}" just reached its usage limit. Remove it to continue booking.`, 409);
        }

        couponCode = claimedOffer.code;
        couponDiscount = applied.discountAmount;
        offerId = claimedOffer._id;
        totalAmount = applied.finalAmount;
    }

    // Create booking with coupon & seat rollback
    try {
        const booking = await bookingModel.create({
            user: userId,
            package: pkg._id,
            travelDate: data.travelDate,
            numberOfTravelers: travelers,
            contactDetails: data.contactDetails,
            specialRequests: data.specialRequests,
            basePricePerPerson,
            pricePerPerson,
            baseAmount,
            packageDiscount,
            subTotal,
            couponCode,
            couponDiscount,
            offer: offerId,
            totalAmount,
            paymentMethod: data.paymentMethod,
            bookingStatus: data.paymentMethod === "Pay Later" ? "Confirmed" : "Pending",
        });

        const postInsertBooked = await getBookedSeatsForDate(pkg._id, data.travelDate);
        if (postInsertBooked > pkg.maxGroupSize) {
            await bookingModel.findByIdAndDelete(booking._id);
            throw createError("Another traveler just booked the remaining seats for this date. Please choose another date.", 409);
        }

        const populatedBooking = await booking.populate([
            { path: "package", select: "name location duration images price discountedPrice" },
            { path: "offer", select: "title code discountType discountValue maxDiscountAmount" },
        ]);

        sendBookingEmail(populatedBooking, "CREATED").catch((err) =>
            console.error("Booking creation email failed:", err.message)
        );

        return populatedBooking;
    } catch (error) {
        if (offerId) {
            await offerModel.findOneAndUpdate(
                { _id: offerId, usedCount: { $gt: 0 } },
                { $inc: { usedCount: -1 } }
            );
        }
        throw error;
    }
};

const getMyBookingsService = async (userId) => {
    return bookingModel
        .find({ user: userId })
        .populate("package", "name location duration images price discountedPrice")
        .populate("offer", "title code discountType discountValue maxDiscountAmount")
        .sort({ createdAt: -1 })
        .lean();
};


const getAllBookingsService = async () => {
    return bookingModel
        .find()
        .populate("user", "name email phone")
        .populate("package", "name location duration maxGroupSize images price discountedPrice")
        .populate("offer", "code title discountType discountValue maxDiscountAmount minOrderAmount")
        .populate("verifiedBy", "name email")
        .sort({ createdAt: -1 })
        .lean();
};


const cancelBookingService = async (bookingId, user, reason = "") => {
    const booking = await bookingModel.findById(bookingId);

    if (!booking) {
        throw createError("Booking not found", 404);
    }

    if (
        user.role === "Visitor" &&
        booking.user.toString() !== user._id.toString()
    ) {
        throw createError("You are not authorized to cancel this booking", 403);
    }

    if (booking.bookingStatus === "Cancelled") {
        throw createError("Booking is already cancelled", 400);
    }

    booking.bookingStatus = "Cancelled";
    booking.cancellationReason = reason;
    if (booking.paymentStatus === "Paid") {
        booking.paymentStatus = "Refunded";
    }

    if (booking.offer) {
        await offerModel.findOneAndUpdate({ _id: booking.offer, usedCount: { $gt: 0 } }, { $inc: { usedCount: -1 } });
    }

    await booking.save();

    const populatedCancelled = await booking.populate("package", "name location duration price discountedPrice");

    sendBookingEmail(populatedCancelled, "CANCELLED").catch((err) =>
        console.error("Booking cancellation email failed:", err.message)
    );

    return populatedCancelled;
};


const updateBookingStatusService = async (bookingId, data) => {
    const booking = await bookingModel.findById(bookingId);

    if (!booking) {
        throw createError("Booking not found", 404);
    }

    const prevStatus = booking.bookingStatus;

    if (data.bookingStatus) booking.bookingStatus = data.bookingStatus;
    if (data.paymentStatus) booking.paymentStatus = data.paymentStatus;
    if (data.cancellationReason !== undefined) {
        booking.cancellationReason = data.cancellationReason;
    }

    if (prevStatus !== "Cancelled" && booking.bookingStatus === "Cancelled" && booking.offer) {
        await offerModel.findOneAndUpdate({ _id: booking.offer, usedCount: { $gt: 0 } }, { $inc: { usedCount: -1 } });
    }

    await booking.save();

    const populatedBooking = await booking.populate("package", "name location duration price discountedPrice");

    if (prevStatus !== "Confirmed" && populatedBooking.bookingStatus === "Confirmed") {
        sendBookingEmail(populatedBooking, "CONFIRMED").catch((err) =>
            console.error("Booking confirmation email failed:", err.message)
        );
    } else if (prevStatus !== "Cancelled" && populatedBooking.bookingStatus === "Cancelled") {
        sendBookingEmail(populatedBooking, "CANCELLED").catch((err) =>
            console.error("Booking cancellation email failed:", err.message)
        );
    }

    return populatedBooking;
};


const adminUpdateBookingService = async (bookingId, adminUserId, data) => {
    const booking = await bookingModel.findById(bookingId).populate("package", "name location duration maxGroupSize images price discountedPrice").populate("offer");

    if (!booking) {
        throw createError("Booking not found", 404);
    }

    const prevStatus = booking.bookingStatus;

    if (data.numberOfTravelers !== undefined) {
        const travelers = Number(data.numberOfTravelers);
        const maxAllowed = booking.package?.maxGroupSize || 50;
        if (travelers < 1 || travelers > maxAllowed) {
            throw createError(`Travelers must be between 1 and ${maxAllowed}`, 400);
        }

        const baseRate = booking.basePricePerPerson || booking.package?.price || booking.pricePerPerson;

        booking.numberOfTravelers = travelers;
        booking.basePricePerPerson = baseRate;
        booking.baseAmount = baseRate * travelers;
        booking.packageDiscount = Math.max(0, (baseRate - booking.pricePerPerson) * travelers);
        booking.subTotal = booking.pricePerPerson * travelers;

        if (booking.offer && booking.subTotal >= (booking.offer.minOrderAmount || 0)) {
            let rawDiscount = booking.offer.discountType === "PERCENTAGE" ? Math.round((booking.subTotal * booking.offer.discountValue) / 100) : booking.offer.discountValue;

            if (booking.offer.discountType === "PERCENTAGE" && booking.offer.maxDiscountAmount > 0) {
                rawDiscount = Math.min(rawDiscount, booking.offer.maxDiscountAmount);
            }

            booking.couponDiscount = Math.min(rawDiscount, booking.subTotal);
        } else if (booking.offer) {
            booking.couponDiscount = 0;
        } else if (booking.couponDiscount > 0) {
            booking.couponDiscount = Math.min(booking.couponDiscount, booking.subTotal);
        }

        booking.totalAmount = Math.max(0, booking.subTotal - (booking.couponDiscount || 0));
    }

    if (data.travelDate !== undefined) {
        booking.travelDate = data.travelDate;
    }

    if (data.bookingStatus !== undefined) {
        booking.bookingStatus = data.bookingStatus;
    }
    if (data.cancellationReason !== undefined) {
        booking.cancellationReason = data.cancellationReason;
    }

    const offerId = booking.offer?._id || booking.offer;
    if (offerId) {
        if (prevStatus !== "Cancelled" && booking.bookingStatus === "Cancelled") {
            await offerModel.findOneAndUpdate(
                { _id: offerId, usedCount: { $gt: 0 } },
                { $inc: { usedCount: -1 } }
            );
        } else if (prevStatus === "Cancelled" && booking.bookingStatus !== "Cancelled") {
            await offerModel.findByIdAndUpdate(offerId, { $inc: { usedCount: 1 } });
        }
    }

    if (data.paymentMethod !== undefined) {
        booking.paymentMethod = data.paymentMethod;
    }

    if (data.paymentStatus !== undefined) {
        booking.paymentStatus = data.paymentStatus;

        if (data.isPaymentVerified === undefined) {
            if (data.paymentStatus === "Paid") {
                booking.isPaymentVerified = true;
                booking.verifiedBy = adminUserId;
            } else if (
                data.paymentStatus === "Pending" ||
                data.paymentStatus === "Failed"
            ) {
                booking.isPaymentVerified = false;
                booking.verifiedBy = null;
            }
        }
    }

    if (data.isPaymentVerified !== undefined) {
        booking.isPaymentVerified = data.isPaymentVerified;
        booking.verifiedBy = data.isPaymentVerified ? adminUserId : null;

        if (
            data.isPaymentVerified === true &&
            booking.paymentStatus === "Pending" &&
            !data.paymentStatus
        ) {
            booking.paymentStatus = "Paid";
        }
    }

    if (data.contactDetails) {
        booking.contactDetails = {
            ...booking.contactDetails.toObject(),
            ...data.contactDetails,
        };
    }

    if (data.specialRequests !== undefined) {
        booking.specialRequests = data.specialRequests;
    }

    await booking.save();

    const updatedBooking = await bookingModel
        .findById(booking._id)
        .populate("user", "name email phone")
        .populate(
            "package",
            "name location duration maxGroupSize images price discountedPrice"
        )
        .populate("offer", "code title discountType discountValue maxDiscountAmount minOrderAmount")
        .populate("verifiedBy", "name email")
        .lean();

    if (prevStatus !== "Confirmed" && updatedBooking.bookingStatus === "Confirmed") {
        sendBookingEmail(updatedBooking, "CONFIRMED").catch((err) =>
            console.error("Booking confirmation email failed:", err.message)
        );
    } else if (prevStatus !== "Cancelled" && updatedBooking.bookingStatus === "Cancelled") {
        sendBookingEmail(updatedBooking, "CANCELLED").catch((err) =>
            console.error("Booking cancellation email failed:", err.message)
        );
    }

    return updatedBooking;
};

module.exports = { createBookingService, getMyBookingsService, getAllBookingsService, cancelBookingService, updateBookingStatusService, adminUpdateBookingService };