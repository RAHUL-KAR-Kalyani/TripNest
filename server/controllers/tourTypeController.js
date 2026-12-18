
const mongoose = require("mongoose");

const tourTypeService = require("../services/tourTypeService");

const createTourType = async (req, res) => {
    try {
        const tourType = await tourTypeService.createTourTypeService(req.body);

        return res.status(201).json({
            success: true,
            message: "Tour type created successfully",
            tourType,
        });
    } catch (error) {
        return res.status(error.statusCode || (error.code === 11000 ? 409 : 500)).json({
            success: false,
            message: error.code === 11000 ? "Tour type already exists" : error.message,
        });
    }
};

const getAllTourTypes = async (req, res) => {
    try {
        const tourTypes = await tourTypeService.getAllTourTypesService();

        return res.status(200).json({
            success: true,
            message: "Tour types fetched successfully",
            total: tourTypes.length,
            tourTypes,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message,
        });
    }
};

const getTourTypeById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid tour type ID",
            });
        }

        const tourType = await tourTypeService.getTourTypeByIdService(id);

        return res.status(200).json({
            success: true,
            message: "Tour type fetched successfully",
            tourType,
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message,
        });
    }
};

const updateTourType = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid tour type ID",
            });
        }

        const tourType = await tourTypeService.updateTourTypeService(id, req.body);

        return res.status(200).json({
            success: true,
            message: "Tour type updated successfully",
            tourType,
        });
    } catch (error) {
        return res.status(error.statusCode || (error.code === 11000 ? 409 : 500)).json({
            success: false,
            message: error.code === 11000 ? "Tour type name already exists" : error.message,
        });
    }
};

const deleteTourType = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid tour type ID",
            });
        }

        await tourTypeService.deleteTourTypeService(id);

        return res.status(200).json({
            success: true,
            message: "Tour type deleted successfully",
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message,
        });
    }
};

module.exports = { createTourType, getAllTourTypes, getTourTypeById, updateTourType, deleteTourType };
