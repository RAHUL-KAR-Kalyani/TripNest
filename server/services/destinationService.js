
const mongoose = require("mongoose");

const destinationModel = require("../models/destinationModel");
const packageModel = require("../models/packageModel");
const tourTypeModel = require("../models/tourTypeModel");

// Reusable service error
const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};

// Validate optional tour type reference
const validateTourType = async (tourTypeId) => {
    if (!tourTypeId) return;

    if (!mongoose.isValidObjectId(tourTypeId)) {
        throw createError("Invalid tour type ID", 400);
    }

    const tourTypeExists = await tourTypeModel.exists({ _id: tourTypeId, isActive: true });

    if (!tourTypeExists) {
        throw createError("Tour type not found or inactive", 404);
    }
};

// Create destination
const createDestinationService = async (data) => {
    const existingDestination = await destinationModel.findOne({ name: data.name });

    if (existingDestination) {
        throw createError("Destination name already exists", 409);
    }

    await validateTourType(data.tourType);

    return destinationModel.create(data);
};

// Get all destinations
const getAllDestinationsService = async () => {
    return destinationModel.find().populate("tourType", "name").sort({ createdAt: -1 }).lean();
};

// Get destination by ID
const getDestinationByIdService = async (id) => {
    const destination = await destinationModel.findById(id).populate("tourType", "name").lean();

    if (!destination) {
        throw createError("Destination not found", 404);
    }

    return destination;
};

// Update destination
const updateDestinationService = async (id, data) => {
    const destination = await destinationModel.findById(id);

    if (!destination) {
        throw createError("Destination not found", 404);
    }

    // Check duplicate name only when the name is changing
    if (data.name && data.name !== destination.name) {
        const existingDestination = await destinationModel.findOne({
            name: data.name,
            _id: { $ne: id },
        });

        if (existingDestination) {
            throw createError("Destination name already exists", 409);
        }
    }

    // Validate tour type only when supplied
    if (data.tourType) {
        await validateTourType(data.tourType);
    }

    Object.assign(destination, data);

    return destination.save();
};

// Delete destination
const deleteDestinationService = async (id) => {
    const destination = await destinationModel.findById(id);

    if (!destination) {
        throw createError("Destination not found", 404);
    }

    // Prevent deletion if packages reference this destination
    const packageExists = await packageModel.exists({
        destination: id,
    });

    if (packageExists) {
        throw createError(
            "Cannot delete this destination because packages are using it",
            409
        );
    }

    await destinationModel.findByIdAndDelete(id);

    return destination;
};

module.exports = { createDestinationService, getAllDestinationsService, getDestinationByIdService, updateDestinationService, deleteDestinationService };
