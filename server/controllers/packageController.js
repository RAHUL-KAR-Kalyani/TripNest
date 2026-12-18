const mongoose = require("mongoose");

const packageService = require("../services/packageService");

const handleControllerError = (res, error, fallbackMessage) => {
    const statusCode = error.statusCode || (error.code === 11000 ? 409 : 500);

    let message = error.message || fallbackMessage;

    if (error.code === 11000) {
        message = "This itinerary is already assigned to another package";
    }

    return res.status(statusCode).json({
        success: false,
        message,
    });
};

const createPackage = async (req, res) => {
    try {
        const packageData = await packageService.createPackageService(req.body);

        return res.status(201).json({
            success: true,
            message: "Package created successfully",
            package: packageData,
        });
    } catch (error) {
        return handleControllerError(res, error, "Failed to create package");
    }
};

const getAllPackages = async (req, res) => {
    try {
        const packages = await packageService.getAllPackagesService();

        return res.status(200).json({
            success: true,
            message: "Packages fetched successfully",
            total: packages.length,
            packages,
        });
    } catch (error) {
        return handleControllerError(res, error, "Failed to fetch packages");
    }
};

const getPackageById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid package ID",
            });
        }

        const packageData = await packageService.getPackageByIdService(id);

        return res.status(200).json({
            success: true,
            message: "Package fetched successfully",
            package: packageData,
        });
    } catch (error) {
        return handleControllerError(res, error, "Failed to fetch package");
    }
};

const updatePackage = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid package ID",
            });
        }

        const packageData = await packageService.updatePackageService(id, req.body);

        return res.status(200).json({
            success: true,
            message: "Package updated successfully",
            package: packageData,
        });
    } catch (error) {
        console.error("Error in updatePackage controller:", error);
        return handleControllerError(res, error, "Failed to update package");
    }
};

const deletePackage = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid package ID",
            });
        }

        await packageService.deletePackageService(id);

        return res.status(200).json({
            success: true,
            message: "Package deleted successfully",
        });
    } catch (error) {
        return handleControllerError(res, error, "Failed to delete package");
    }
};

module.exports = { createPackage, getAllPackages, getPackageById, updatePackage, deletePackage };
