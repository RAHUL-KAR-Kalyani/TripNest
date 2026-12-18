const mongoose = require('mongoose');

const destinationSchema = new mongoose.Schema({
        name: {
            type: String,
            required: true,
            // unique: true,
            // trim: true,
        },
        tourType: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "TourType",
            // required: true,
        },
        description: {
            type: String,
            required: true,
            trim: true,
        },
        image: {
            type: String,
            required: true,
        },
        states: [
            {
                type: String,
                trim: true,
            },
        ],
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    { timestamps: true })

const destinationModel = mongoose.model('Destination', destinationSchema);

module.exports = destinationModel;