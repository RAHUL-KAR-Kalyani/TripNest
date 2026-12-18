const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const helmet = require("helmet");

// Routes
const userRouter = require("./routes/userRouter");
const destinationRouter = require("./routes/destinationRouter");
const packageRouter = require("./routes/packageRouter");
const itineraryRouter = require("./routes/itineraryRouter");
const tourTypeRouter = require("./routes/tourTypeRouter");
const bookingRouter = require("./routes/bookingRouter");

// Error middleware
const errorMiddleware = require("./middleware/errorMiddleware");
const dashboardRouter = require("./routes/dashboardRouter");
const offerRouter = require("./routes/offerRouter");

const app = express();

// CORS configuration
const allowedOrigins = (process.env.FRONTEND_URL).split(",").map((origin) => origin.trim()).filter(Boolean);

const corsOptions = {
	origin: (origin, callback) => {
		if (!origin || allowedOrigins.includes(origin)) {
			return callback(null, true);
		}

		return callback(new Error("Not allowed by CORS"));
	},
	credentials: true,
	methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
	allowedHeaders: ["Content-Type", "Authorization"],
};

// Application settings
app.disable("x-powered-by");

if (process.env.NODE_ENV === "production") {
	app.set("trust proxy", 1);
}

// Security middleware
app.use(helmet());

// Request middleware
app.use(cors(corsOptions));
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: false, limit: "10kb" }));
app.use(cookieParser());

// Static files
app.use(express.static(path.join(__dirname, "public"), {
	maxAge: process.env.NODE_ENV === "production" ? "1d" : 0,
})
);

// Root route
app.get("/", (req, res) => {
	return res.status(200).json({
		success: true,
		message: "TripNest API is running",
	});
});

// Health check
app.get("/health", (req, res) => {
	const mongoose = require("mongoose");

	const databaseConnected = mongoose.connection.readyState === 1;

	return res.status(databaseConnected ? 200 : 503).json({
		success: databaseConnected,
		message: databaseConnected
			? "Server and database are healthy"
			: "Database connection is unavailable",
	});
});

// API routes
app.use("/user", userRouter);
app.use("/destination", destinationRouter);
app.use("/package", packageRouter);
app.use("/itinerary", itineraryRouter);
app.use("/tour-type", tourTypeRouter);
app.use("/booking", bookingRouter);
app.use("/",dashboardRouter);
app.use("/offer", offerRouter);

// 404 handler
app.use((req, res, next) => {
	const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`);
	error.statusCode = 404;
	next(error);
});

// Centralized error handler (must be last)
app.use(errorMiddleware);

module.exports = app;
