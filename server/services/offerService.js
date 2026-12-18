const offerModel = require("../models/offerModel");

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

const createOfferService = async (userId, data) => {
    const existing = await offerModel.exists({ code: data.code.toUpperCase() });
    if (existing) {
        throw createError("Coupon code already exists", 409);
    }

    return offerModel.create({
        ...data,
        code: data.code.toUpperCase(),
        createdBy: userId,
    });
};

const getAllOffersService = async () => {
    return offerModel
        .find()
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 })
        .lean();
};

const getAvailableOffersService = async () => {
    const now = new Date();
    const offers = await offerModel
        .find({
            isActive: true,
            validFrom: { $lte: now },
            validUntil: { $gte: now },
        })
        .select("-createdBy -__v")
        .sort({ createdAt: -1 })
        .lean();

    return offers.filter(
        (o) => o.usageLimit === null || o.usedCount < o.usageLimit
    );
};

const validateAndApplyOfferService = async ({ code, orderAmount }) => {
    const normalizedCode = code?.trim()?.toUpperCase();
    const offer = await offerModel.findOne({ code: normalizedCode });

    if (!offer || !offer.isActive) {
        throw createError("Invalid or inactive coupon code", 400);
    }

    const now = new Date();
    if (now < new Date(offer.validFrom)) {
        throw createError("This coupon is not active yet", 400);
    }
    if (now > new Date(offer.validUntil)) {
        throw createError("This coupon has expired", 400);
    }
    if (offer.usageLimit !== null && offer.usedCount >= offer.usageLimit) {
        throw createError("Coupon redemption limit has been reached", 400);
    }
    if (orderAmount < offer.minOrderAmount) {
        throw createError(
            `Minimum booking amount of ₹${offer.minOrderAmount.toLocaleString("en-IN")} required`,
            400
        );
    }

    let rawDiscount = 0;
    if (offer.discountType === "PERCENTAGE") {
        rawDiscount = Math.round((orderAmount * offer.discountValue) / 100);
        if (offer.maxDiscountAmount !== null && offer.maxDiscountAmount > 0) {
            rawDiscount = Math.min(rawDiscount, offer.maxDiscountAmount);
        }
    } else {
        rawDiscount = offer.discountValue;
    }

    const discountAmount = Math.min(rawDiscount, orderAmount);
    const finalAmount = Math.max(0, orderAmount - discountAmount);

    return {
        offer,
        discountAmount,
        finalAmount,
    };
};

const updateOfferService = async (id, data) => {
    const offer = await offerModel.findByIdAndUpdate(
        id,
        { $set: data },
        { new: true, runValidators: true }
    );

    if (!offer) {
        throw createError("Offer not found", 404);
    }
    return offer;
};

const deleteOfferService = async (id) => {
    const deleted = await offerModel.findByIdAndDelete(id);
    if (!deleted) {
        throw createError("Offer not found", 404);
    }
    return deleted;
};

module.exports = {
    createOfferService,
    getAllOffersService,
    getAvailableOffersService,
    validateAndApplyOfferService,
    updateOfferService,
    deleteOfferService,
};