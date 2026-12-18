const mongoose = require("mongoose");

const dayPlanSchema = new mongoose.Schema(
    {
        day: {
            type: Number,
            required: true,
            min: 1,
        },
        title: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            required: true,
            trim: true,
        },
        activities: [
            {
                type: String,
                trim: true,
            },
        ],
        meals: [
            {
                type: String,
                trim: true,
            },
        ],
        accommodation: {
            type: String,
            trim: true,
            default: "",
        },
    },
    { _id: false }
);

const itinerarySchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },

        days: {
            type: [dayPlanSchema],
            required: true,
            validate: {
                validator: function (daysArr) {
                    if (!Array.isArray(daysArr) || daysArr.length === 0) return false;
                    const dayNumbers = daysArr.map((d) => d.day);
                    return new Set(dayNumbers).size === dayNumbers.length;
                },
                message: "Itinerary must have at least 1 day and no duplicate day numbers",
            },
        },
    },
    { timestamps: true }
);

itinerarySchema.pre("save", function () {
    if (Array.isArray(this.days)) {
        this.days.sort((a, b) => a.day - b.day);
    }
});


const itineraryModel = mongoose.model("Itinerary", itinerarySchema);

module.exports = itineraryModel;