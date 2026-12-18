const mongoose = require("mongoose");

const destinationService = require("../services/destinationService");

const createDestination = async (req, res) => {
    try {
        const destination = await destinationService.createDestinationService(req.body);

        return res.status(201).json({
            success: true,
            message: "Destination created successfully",
            destination,
        });
    } catch (error) {
        return res.status(error.statusCode || (error.code === 11000 ? 409 : 500)).json({
            success: false,
            message: error.code === 11000 ? "Destination name already exists" : error.message || "Failed to create destination",
        });
    }
};

const getAllDestinations = async (req, res) => {
    try {
        const destinations = await destinationService.getAllDestinationsService();

        return res.status(200).json({
            success: true,
            message: "Destinations fetched successfully",
            total: destinations.length,
            destinations,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch destinations",
        });
    }
};

const getDestinationById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid destination ID",
            });
        }

        const destination = await destinationService.getDestinationByIdService(id);

        return res.status(200).json({
            success: true,
            message: "Destination fetched successfully",
            destination,
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to fetch destination",
        });
    }
};

const updateDestination = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid destination ID",
            });
        }

        const destination = await destinationService.updateDestinationService(id, req.body);

        return res.status(200).json({
            success: true,
            message: "Destination updated successfully",
            destination,
        });
    } catch (error) {
        return res.status(error.statusCode || (error.code === 11000 ? 409 : 500)).json({
            success: false,
            message: error.code === 11000 ? "Destination name already exists" : error.message || "Failed to update destination",
        });
    }
};

const deleteDestination = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid destination ID",
            });
        }

        await destinationService.deleteDestinationService(id);

        return res.status(200).json({
            success: true,
            message: "Destination deleted successfully",
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to delete destination",
        });
    }
};

module.exports = { createDestination, getAllDestinations, getDestinationById, updateDestination, deleteDestination };
