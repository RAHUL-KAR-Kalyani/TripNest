const mongoose = require("mongoose");

const packageModel = require("../models/packageModel");
const destinationModel = require("../models/destinationModel");
const tourTypeModel = require("../models/tourTypeModel");
const itineraryModel = require("../models/itineraryModel");

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};


const validatePackageReferences = async ({ destination, tourType, itinerary }) => {
    const references = [
        {
            value: destination,
            model: destinationModel,
            message: "Destination not found",
            required: true,
        },
        {
            value: tourType,
            model: tourTypeModel,
            message: "Tour type not found",
        },
        {
            value: itinerary,
            model: itineraryModel,
            message: "Itinerary not found",
        },
    ];

    const checks = references.filter(({ value, required }) => required || value != null).map(async ({ value, model, message }) => {
        if (!mongoose.isValidObjectId(value)) {
            throw createError(`Invalid reference ID`, 400);
        }

        const exists = await model.exists({ _id: value });

        if (!exists) {
            throw createError(message, 404);
        }
    });

    await Promise.all(checks);
};


const validatePackagePrice = (price, discountedPrice) => {
    if (discountedPrice != null && discountedPrice > price) {
        throw createError("Discounted price cannot be greater than regular price", 400);
    }
};

const createPackageService = async (data) => {
    await validatePackageReferences(data);

    validatePackagePrice(data.price, data.discountedPrice);

    // Check whether the itinerary is already assigned
    if (data.itinerary) {
        const itineraryAlreadyAssigned = await packageModel.exists({ itinerary: data.itinerary });

        if (itineraryAlreadyAssigned) {
            throw createError("This itinerary is already assigned to another package", 409);
        }
    }

    return packageModel.create(data);
};

const getAllPackagesService = async () => {
    return packageModel.find().populate("destination", "name image states").populate("tourType", "name").populate("itinerary").sort({ createdAt: -1 }).lean();
};

const getPackageByIdService = async (id) => {
    const packageData = await packageModel.findById(id).populate("destination", "name image states").populate("tourType", "name").populate("itinerary").lean();

    if (!packageData) {
        throw createError("Package not found", 404);
    }

    return packageData;
};


const updatePackageService = async (id, data) => {
    const packageData = await packageModel.findById(id);

    if (!packageData) {
        throw createError("Package not found", 404);
    }

    // Validate references using the existing values when fields are omitted
    await validatePackageReferences({ destination: data.destination ?? packageData.destination, tourType: data.tourType ?? packageData.tourType, itinerary: data.itinerary ?? packageData.itinerary });

    // Check itinerary assignment only when it is changed
    if (data.itinerary && data.itinerary.toString() !== packageData.itinerary?.toString()) {
        const itineraryAlreadyAssigned = await packageModel.exists({ itinerary: data.itinerary, _id: { $ne: id } });
        if (itineraryAlreadyAssigned) {
            throw createError("This itinerary is already assigned to another package", 409);
        }
    }

    // Validate the final price values
    const finalPrice = data.price ?? packageData.price;
    const finalDiscountedPrice = data.discountedPrice !== undefined ? data.discountedPrice : packageData.discountedPrice;

    validatePackagePrice(finalPrice, finalDiscountedPrice);
    Object.assign(packageData, data);
    await packageData.save();
    return packageData;
};

const deletePackageService = async (id) => {
    const packageData = await packageModel.findByIdAndDelete(id);

    if (!packageData) {
        throw createError("Package not found", 404);
    }

    return packageData;
};

module.exports = { createPackageService, getAllPackagesService, getPackageByIdService, updatePackageService, deletePackageService };
