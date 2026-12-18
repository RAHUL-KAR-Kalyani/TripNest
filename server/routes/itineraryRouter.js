const express = require("express");
const itineraryRouter = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const validateMiddleware = require("../middleware/validateMiddleware");
const { createItinerarySchema, updateItinerarySchema } = require("../validations/itineraryValidation");
const { createItinerary, getAllItineraries, getItineraryById, updateItinerary, deleteItinerary } = require("../controllers/itineraryController");


// Authorization middleware
const staffAccess = [authMiddleware, roleMiddleware(["Admin", "Employee"])];

// Public routes
itineraryRouter.get("/get-itineraries", getAllItineraries);
itineraryRouter.get("/get-itinerary/:id", getItineraryById);

// Protected routes
itineraryRouter.post("/create-itinerary", ...staffAccess, validateMiddleware(createItinerarySchema), createItinerary);
itineraryRouter.put("/update-itinerary/:id", ...staffAccess, validateMiddleware(updateItinerarySchema), updateItinerary);
itineraryRouter.delete("/delete-itinerary/:id", ...staffAccess, deleteItinerary);

module.exports = itineraryRouter;
