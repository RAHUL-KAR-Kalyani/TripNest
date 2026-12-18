const mongoose = require("mongoose");
const offerService = require("../services/offerService");

const createOffer = async (req, res) => {
    try {
        const offer = await offerService.createOfferService(req.user._id, req.body);
        return res.status(201).json({
            success: true,
            message: "Offer created successfully",
            offer,
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to create offer",
        });
    }
};

const getAllOffers = async (req, res) => {
    try {
        const offers = await offerService.getAllOffersService();
        return res.status(200).json({
            success: true,
            total: offers.length,
            offers,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch offers",
        });
    }
};

const getAvailableOffers = async (req, res) => {
    try {
        const offers = await offerService.getAvailableOffersService();
        return res.status(200).json({
            success: true,
            offers,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Failed to fetch available offers",
        });
    }
};

const applyOffer = async (req, res) => {
    try {
        const { offer, discountAmount, finalAmount } =
            await offerService.validateAndApplyOfferService(req.body);

        return res.status(200).json({
            success: true,
            message: `Coupon "${offer.code}" applied! You saved ₹${discountAmount.toLocaleString("en-IN")}`,
            offer: {
                _id: offer._id,
                title: offer.title,
                code: offer.code,
                discountType: offer.discountType,
                discountValue: offer.discountValue,
                maxDiscountAmount: offer.maxDiscountAmount,
                minOrderAmount: offer.minOrderAmount,
            },
            discountAmount,
            finalAmount,
        });
    } catch (error) {
        return res.status(error.statusCode || 400).json({
            success: false,
            message: error.message || "Could not apply coupon",
        });
    }
};

const updateOffer = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: "Invalid offer ID" });
        }

        const offer = await offerService.updateOfferService(id, req.body);
        return res.status(200).json({
            success: true,
            message: "Offer updated successfully",
            offer,
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to update offer",
        });
    }
};

const deleteOffer = async (req, res) => {
    try {
        const { id } = req.params;
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({ success: false, message: "Invalid offer ID" });
        }

        await offerService.deleteOfferService(id);
        return res.status(200).json({
            success: true,
            message: "Offer deleted successfully",
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to delete offer",
        });
    }
};

module.exports = { createOffer, getAllOffers, getAvailableOffers, applyOffer, updateOffer, deleteOffer };