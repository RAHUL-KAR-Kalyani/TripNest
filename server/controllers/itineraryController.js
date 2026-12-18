const mongoose = require("mongoose");
const itineraryService = require("../services/itineraryService");

const validateId = (id) => mongoose.isValidObjectId(id);

const createItinerary = async (req, res) => {
    try {
        const itinerary = await itineraryService.createItineraryService(req.body);

        return res.status(201).json({
            success: true,
            message: "Itinerary created successfully",
            itinerary,
        });
    } catch (error) {
        return res.status(error.statusCode || (error.code === 11000 ? 409 : 500)).json({
            success: false,
            message:
                error.code === 11000
                    ? "An itinerary with this title already exists"
                    : error.message || "Failed to create itinerary",
        });
    }
};

const getAllItineraries = async (req, res) => {
    try {
        const itineraries = await itineraryService.getAllItinerariesService();

        return res.status(200).json({
            success: true,
            message: "Itineraries fetched successfully",
            total: itineraries.length,
            itineraries,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch itineraries",
        });
    }
};

const getItineraryById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validateId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid itinerary ID",
            });
        }

        const itinerary = await itineraryService.getItineraryByIdService(id);

        return res.status(200).json({
            success: true,
            message: "Itinerary fetched successfully",
            itinerary,
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to fetch itinerary",
        });
    }
};

const updateItinerary = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validateId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid itinerary ID",
            });
        }

        const itinerary = await itineraryService.updateItineraryService(id, req.body);

        return res.status(200).json({
            success: true,
            message: "Itinerary updated successfully",
            itinerary,
        });
    } catch (error) {
        return res.status(error.statusCode || (error.code === 11000 ? 409 : 500)).json({
            success: false,
            message:
                error.code === 11000
                    ? "An itinerary with this title already exists"
                    : error.message || "Failed to update itinerary",
        });
    }
};

const deleteItinerary = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validateId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid itinerary ID",
            });
        }

        await itineraryService.deleteItineraryService(id);

        return res.status(200).json({
            success: true,
            message: "Itinerary deleted successfully",
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to delete itinerary",
        });
    }
};

module.exports = { createItinerary, getAllItineraries, getItineraryById, updateItinerary, deleteItinerary };