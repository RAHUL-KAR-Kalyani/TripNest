const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
    {
        bookingCode: {
            type: String,
            unique: true,
            trim: true,
        },
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        package: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Package",
            required: true,
        },
        travelDate: {
            type: Date,
            required: true,
        },
        numberOfTravelers: {
            type: Number,
            required: true,
            min: 1,
        },
        contactDetails: {
            fullName: { type: String, required: true, trim: true },
            email: { type: String, required: true, trim: true, lowercase: true },
            phone: { type: String, required: true, trim: true },
        },
        specialRequests: {
            type: String,
            trim: true,
            default: "",
        },
        basePricePerPerson: {
            type: Number,
            min: 0,
            default: 0,
        },
        pricePerPerson: {
            type: Number,
            required: true,
            min: 0,
        },
        baseAmount: {
            type: Number,
            min: 0,
            default: 0,
        },
        packageDiscount: {
            type: Number,
            min: 0,
            default: 0,
        },
        subTotal: {
            type: Number,
            min: 0,
            default: 0,
        },
        couponCode: {
            type: String,
            default: null,
        },
        couponDiscount: {
            type: Number,
            min: 0,
            default: 0,
        },
        offer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Offer",
            default: null,
        },
        totalAmount: {
            type: Number,
            required: true,
            min: 0,
        },

        bookingStatus: {
            type: String,
            enum: ["Pending", "Confirmed", "Cancelled"],
            default: "Pending",
        },
        paymentStatus: {
            type: String,
            enum: ["Pending", "Paid", "Failed", "Refunded"],
            default: "Pending",
        },
        paymentMethod: {
            type: String,
            enum: ["Online", "Pay Later"],
            default: "Online",
        },
        cancellationReason: {
            type: String,
            trim: true,
            default: "",
        },
        isPaymentVerified: {
            type: Boolean,
            default: false,
        },
        verifiedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            default: null,
        },
    },
    { timestamps: true }
);

bookingSchema.pre("save", function () {
    if (!this.bookingCode) {
        const randomNum = Math.floor(100000 + Math.random() * 900000);
        this.bookingCode = `TN-${randomNum}`;
    }
});

module.exports = mongoose.model("Booking", bookingSchema);