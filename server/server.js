require("dotenv").config();
const http = require("http");
const app = require("./app");
const connectDB = require("./config/db");

const PORT = process.env.PORT;

// Create HTTP server
const server = http.createServer(app);

let isShuttingDown = false;

// Validate environment variables
const validateEnvironment = () => {
    const requiredVariables = ["MONGO_URI", "FRONTEND_URL", "SECRET_KEY"];

    const missingVariables = requiredVariables.filter((variable) => !process.env[variable]);

    if (missingVariables.length > 0) {
        throw new Error(
            `Missing environment variables: ${missingVariables.join(", ")}`
        );
    }
};

// Start server
const startServer = async () => {
    try {
        validateEnvironment();
        // Connect to MongoDB before accepting requests        
        await connectDB();
        server.listen(PORT, () => {
            console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
            console.log(`Server is running at: http://localhost:${PORT}/`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

// Graceful shutdown
const shutdown = async (signal) => {
    if (isShuttingDown) return;
    isShuttingDown = true;
    console.log(`${signal} received. Starting graceful shutdown...`);

    const forceShutdownTimer = setTimeout(() => {
        console.error("Graceful shutdown timed out");
        process.exit(1);
    }, 10000);

    forceShutdownTimer.unref();
    server.close(async (error) => {
        if (error) {
            console.error("HTTP server shutdown failed:", error);
            process.exit(1);
        }

        try {
            const mongoose = require("mongoose");
            await mongoose.connection.close();
            clearTimeout(forceShutdownTimer);
            console.log("MongoDB connection closed");
            console.log("TripNest server stopped successfully");
            process.exit(0);
        } catch (error) {
            console.error("Database shutdown failed:", error);
            process.exit(1);
        }
    });
};

// Process signals
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

// Unexpected promise rejections
process.on("unhandledRejection", (reason) => {
    console.error("Unhandled Promise Rejection:", reason);
    shutdown("unhandledRejection");
});

// Uncaught exceptions
process.on("uncaughtException", (error) => {
    console.error("Uncaught Exception:", error);
    process.exit(1);
});

// Initialize application
startServer();
