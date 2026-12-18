const express = require("express");
const offerRouter = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const validateMiddleware = require("../middleware/validateMiddleware");
const { createOfferSchema, updateOfferSchema, applyOfferSchema } = require("../validations/offerValidation");
const { createOffer, getAllOffers, getAvailableOffers, applyOffer, updateOffer, deleteOffer } = require("../controllers/offerController");

const staffAccess = [authMiddleware, roleMiddleware(["Admin", "Employee"])];

// Visitor / Checkout routes
offerRouter.get("/available", authMiddleware, getAvailableOffers);
offerRouter.post("/apply", authMiddleware, validateMiddleware(applyOfferSchema), applyOffer);

// Admin & Employee routes
offerRouter.post("/create-offer", ...staffAccess, validateMiddleware(createOfferSchema), createOffer);
offerRouter.get("/all", ...staffAccess, getAllOffers);
offerRouter.patch("/update-offer/:id", ...staffAccess, validateMiddleware(updateOfferSchema), updateOffer);
offerRouter.delete("/delete-offer/:id", ...staffAccess, deleteOffer);

module.exports = offerRouter;