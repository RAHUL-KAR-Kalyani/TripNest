const express = require("express");
const packageRouter = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const validateMiddleware = require("../middleware/validateMiddleware");
const { createPackageSchema, updatePackageSchema } = require("../validations/packageValidation");
const { createPackage, getAllPackages, getPackageById, updatePackage, deletePackage } = require("../controllers/packageController");

// Authorization middleware
const staffAccess = [authMiddleware, roleMiddleware(["Admin", "Employee"])];

// Public routes
packageRouter.get("/get-packages", getAllPackages);
packageRouter.get("/get-package/:id", getPackageById);

// Protected routes
packageRouter.post("/create-package", ...staffAccess, validateMiddleware(createPackageSchema), createPackage);
packageRouter.put("/update-package/:id", ...staffAccess, validateMiddleware(updatePackageSchema), updatePackage);
packageRouter.delete("/delete-package/:id", ...staffAccess, deletePackage);

module.exports = packageRouter;
