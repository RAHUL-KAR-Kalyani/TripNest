const express = require("express");
const userRouter = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const validateMiddleware = require("../middleware/validateMiddleware");
const { registerSchema, loginSchema, updatePasswordSchema, updateProfileSchema, staffRoleSchema } = require("../validations/userValidation");
const {
    registerController,
    loginController,
    logoutController,
    profileController,
    updatePasswordController,
    updateProfileController,
    getAllVisitorsController,
    forgotPasswordController,
    resetPasswordController
} = require("../controllers/userController");




// Authorization middleware
const staffAccess = [authMiddleware, roleMiddleware(["Admin", "Employee"])];
// const visitorAccess = [authMiddleware, roleMiddleware(["Visitor"])];
// const allAccess = [authMiddleware, roleMiddleware(["Admin", "Employee", "Visitor"])];

// Public routes
userRouter.post("/register", validateMiddleware(registerSchema), registerController);
userRouter.post("/login", validateMiddleware(loginSchema), loginController);
userRouter.post("/forgot-password", forgotPasswordController);
userRouter.post("/reset-password/:token", resetPasswordController);

// Protected routes
userRouter.get("/profile", authMiddleware, profileController);
userRouter.put("/update-profile", authMiddleware, validateMiddleware(updateProfileSchema), updateProfileController);
userRouter.put("/update-password", authMiddleware, validateMiddleware(updatePasswordSchema), updatePasswordController);
userRouter.get("/logout", authMiddleware, logoutController);

// Admin & Employee routes
userRouter.get("/visitors", ...staffAccess, getAllVisitorsController);


module.exports = userRouter;
