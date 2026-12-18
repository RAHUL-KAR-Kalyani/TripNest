const tourTypeModel = require("../models/tourTypeModel");
const packageModel = require("../models/packageModel");

const createError = (message, statusCode) => {
    const error = new Error(message);
    error.statusCode = statusCode;
    return error;
};


const createTourTypeService = async (data) => {
    const existingTourType = await tourTypeModel.findOne({
        name: data.name,
    });

    if (existingTourType) {
        throw createError("Tour type already exists", 409);
    }

    return await tourTypeModel.create(data);
};


const getAllTourTypesService = async () => {
    return await tourTypeModel.find().sort({ createdAt: -1 });
};


const getTourTypeByIdService = async (id) => {
    const tourType = await tourTypeModel.findById(id);

    if (!tourType) {
        throw createError("Tour type not found", 404);
    }

    return tourType;
};


const updateTourTypeService = async (id, data) => {
    const tourType = await tourTypeModel.findById(id);

    if (!tourType) {
        throw createError("Tour type not found", 404);
    }

    

    if (data.name && data.name !== tourType.name) {
        const existingTourType = await tourTypeModel.findOne({
            name: data.name,
            _id: { $ne: id },
        });

        if (existingTourType) {
            throw createError("Tour type name already exists", 409);
        }
    }

    Object.assign(tourType, data);

    return await tourType.save();
};


const deleteTourTypeService = async (id) => {
    const tourType = await tourTypeModel.findById(id);

    if (!tourType) {
        throw createError("Tour type not found", 404);
    }

    // Check whether any package is using this tour type
    const packageExists = await packageModel.exists({
        tourType: id,
    });

    if (packageExists) {
        throw createError(
            "Cannot delete this tour type because packages are using it",
            409
        );
    }

    await tourTypeModel.findByIdAndDelete(id);

    return tourType;
};

module.exports = {
    createTourTypeService,
    getAllTourTypesService,
    getTourTypeByIdService,
    updateTourTypeService,
    deleteTourTypeService,
};
