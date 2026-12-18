const express = require("express");
const dashboardRouter = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const { getAdminDashboardStats } = require("../controllers/dashboardController");
// const validateMiddleware = require("../middleware/validateMiddleware");


// Authorization middleware
// const adminAccess = [authMiddleware, roleMiddleware(["Admin"])];
const staffAccess = [authMiddleware, roleMiddleware(["Admin", "Employee"])];


dashboardRouter.get("/admindashboard", ...staffAccess, getAdminDashboardStats);

module.exports = dashboardRouter;