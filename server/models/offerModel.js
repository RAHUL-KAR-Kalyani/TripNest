const mongoose = require("mongoose");

const offerSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Offer title is required"],
            trim: true,
        },
        code: {
            type: String,
            required: [true, "Coupon code is required"],
            unique: true,
            uppercase: true,
            trim: true,
        },
        description: {
            type: String,
            trim: true,
            default: "",
        },
        discountType: {
            type: String,
            enum: ["PERCENTAGE", "FLAT"],
            required: true,
        },
        discountValue: {
            type: Number,
            required: true,
            min: 1,
        },
        maxDiscountAmount: {
            type: Number,
            min: 0,
            default: null,
        },
        minOrderAmount: {
            type: Number,
            min: 0,
            default: 0,
        },
        validFrom: {
            type: Date,
            default: Date.now,
        },
        validUntil: {
            type: Date,
            required: [true, "Expiry date is required"],
        },
        usageLimit: {
            type: Number,
            min: 1,
            default: null, // unlimited uses
        },
        usedCount: {
            type: Number,
            min: 0,
            default: 0,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model("Offer", offerSchema);