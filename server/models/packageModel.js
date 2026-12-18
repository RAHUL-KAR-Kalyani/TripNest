const mongoose = require("mongoose");

const packageSchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },

        description: {
            type: String,
            required: true,
            trim: true,
        },

        destination: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Destination",
            required: true,
        },

        tourType: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "TourType",
        },

        itinerary: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Itinerary",
        },

        location: {
            type: String,
            trim: true,
        },

        duration: {
            days: {
                type: Number,
                required: true,
                min: 1,
            },
            nights: {
                type: Number,
                required: true,
                min: 0,
            },
        },

        price: {
            type: Number,
            required: true,
            min: 0,
        },

        discountedPrice: {
            type: Number,
            default: null,
            min: 0,
        },

        maxGroupSize: {
            type: Number,
            default: 10,
            min: 1,
        },

        images: [
            {
                type: String,
                trim: true,
            },
        ],

        highlights: [
            {
                type: String,
                trim: true,
            },
        ],

        inclusions: [
            {
                type: String,
                trim: true,
            },
        ],

        exclusions: [
            {
                type: String,
                trim: true,
            },
        ],

        isFeatured: {
            type: Boolean,
            default: false,
        },

        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true }
);

packageSchema.index(
    { itinerary: 1 },
    {
        unique: true,
        partialFilterExpression: {
            itinerary: { $type: "objectId" },
        },
    }
);

const packageModel = mongoose.model("Package", packageSchema);

module.exports = packageModel;