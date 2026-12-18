const express = require("express");
const bookingRouter = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");
const validateMiddleware = require("../middleware/validateMiddleware");
const { createBookingSchema, updateBookingStatusSchema, adminUpdateBookingSchema } = require("../validations/bookingValidation");
const { createBooking, getMyBookings, cancelBooking, getAllBookings, updateBookingStatus, adminUpdateBooking } = require("../controllers/bookingController");


// Authorization middleware
// const visitorAccess = [authMiddleware, roleMiddleware(["Visitor"])];
const allAccess = [authMiddleware, roleMiddleware(["Admin", "Employee", "Visitor"])];
const staffAccess = [authMiddleware, roleMiddleware(["Admin", "Employee"])];


// Protected routes
bookingRouter.post("/create-booking", ...allAccess, validateMiddleware(createBookingSchema), createBooking);
bookingRouter.get("/my-bookings", ...allAccess, getMyBookings);
bookingRouter.patch("/cancel-booking/:id", ...allAccess, cancelBooking);

// Admin & Employee routes
bookingRouter.get("/all-bookings", ...staffAccess, getAllBookings);
bookingRouter.patch("/update-status/:id", ...staffAccess, validateMiddleware(updateBookingStatusSchema), updateBookingStatus);
bookingRouter.patch("/admin/:id", ...staffAccess, validateMiddleware(adminUpdateBookingSchema), adminUpdateBooking);

module.exports = bookingRouter;