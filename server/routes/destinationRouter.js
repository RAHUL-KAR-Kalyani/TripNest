const express = require("express");
const destinationRouter = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const validateMiddleware = require("../middleware/validateMiddleware");
const { createDestinationSchema, updateDestinationSchema } = require("../validations/destinationValidation");
const { createDestination, getAllDestinations, getDestinationById, updateDestination, deleteDestination } = require("../controllers/destinationController");

// Authorization middleware
const adminAccess = [authMiddleware, roleMiddleware(["Admin"])];
// const staffAccess = [authMiddleware, roleMiddleware(["Admin", "Employee"])];

// Public routes
destinationRouter.get("/get-destinations", getAllDestinations);
destinationRouter.get("/get-destination/:id", getDestinationById);

// Protected routes
destinationRouter.post("/create-destination", ...adminAccess, validateMiddleware(createDestinationSchema), createDestination);
destinationRouter.put("/update-destination/:id", ...adminAccess, validateMiddleware(updateDestinationSchema), updateDestination);
destinationRouter.delete("/delete-destination/:id", ...adminAccess, deleteDestination);

module.exports = destinationRouter;
