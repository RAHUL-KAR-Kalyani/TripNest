const mongoose = require("mongoose");
const bookingService = require("../services/bookingService");

const validateId = (id) => mongoose.isValidObjectId(id);

const createBooking = async (req, res) => {
    try {
        const booking = await bookingService.createBookingService(
            req.user._id,
            req.body
        );

        return res.status(201).json({
            success: true,
            message: "Booking created successfully",
            booking,
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to create booking",
        });
    }
};

const getMyBookings = async (req, res) => {
    try {
        const bookings = await bookingService.getMyBookingsService(req.user._id);

        return res.status(200).json({
            success: true,
            message: "Your bookings fetched successfully",
            total: bookings.length,
            bookings,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch bookings",
        });
    }
};

const getAllBookings = async (req, res) => {
    try {
        const bookings = await bookingService.getAllBookingsService();

        return res.status(200).json({
            success: true,
            message: "All bookings fetched successfully",
            total: bookings.length,
            bookings,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Failed to fetch bookings",
        });
    }
};

const cancelBooking = async (req, res) => {
    try {
        const { id } = req.params;
        if (!validateId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID",
            });
        }

        const booking = await bookingService.cancelBookingService(
            id,
            req.user,
            req.body?.cancellationReason
        );

        return res.status(200).json({
            success: true,
            message: "Booking cancelled successfully",
            booking,
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to cancel booking",
        });
    }
};

const updateBookingStatus = async (req, res) => {
    try {
        const { id } = req.params;
        if (!validateId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID",
            });
        }

        const booking = await bookingService.updateBookingStatusService(id, req.body);

        return res.status(200).json({
            success: true,
            message: "Booking status updated successfully",
            booking,
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to update booking status",
        });
    }
};


const adminUpdateBooking = async (req, res) => {
    try {
        const { id } = req.params;
        if (!validateId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid booking ID",
            });
        }

        const booking = await bookingService.adminUpdateBookingService(
            id,
            req.user._id,
            req.body
        );

        return res.status(200).json({
            success: true,
            message: "Booking updated successfully",
            booking,
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to update booking",
        });
    }
};

module.exports = { createBooking, getMyBookings, getAllBookings, cancelBooking, updateBookingStatus, adminUpdateBooking };