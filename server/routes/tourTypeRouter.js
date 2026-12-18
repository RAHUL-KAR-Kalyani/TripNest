const express = require("express");
const tourTypeRouter = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const validateMiddleware = require("../middleware/validateMiddleware");
const tourTypeController = require("../controllers/tourTypeController");
const { createTourTypeSchema, updateTourTypeSchema } = require("../validations/tourTypeValidation");


// Authorization middleware
const staffAccess = [authMiddleware, roleMiddleware(["Admin", "Employee"])];
// const visitorAccess = [authMiddleware, roleMiddleware(["Visitor"])];
// const allAccess = [authMiddleware, roleMiddleware(["Admin", "Employee", "Visitor"])];


// PUBLIC ROUTES
tourTypeRouter.get("/get-tour-types", tourTypeController.getAllTourTypes);
tourTypeRouter.get("/get-tour-type/:id", tourTypeController.getTourTypeById);

// PROTECTED ROUTES
tourTypeRouter.post("/create-tour-type", ...staffAccess, validateMiddleware(createTourTypeSchema), tourTypeController.createTourType);
tourTypeRouter.put("/update-tour-type/:id", ...staffAccess, validateMiddleware(updateTourTypeSchema), tourTypeController.updateTourType);
tourTypeRouter.delete("/delete-tour-type/:id", ...staffAccess, tourTypeController.deleteTourType);

module.exports = tourTypeRouter;
