const errorMiddleware = (err, req, res, next) => {
    console.error("Application Error:", {
        message: err.message,
        method: req.method,
        url: req.originalUrl,
    });

    if (res.headersSent) {
        return next(err);
    }

    const statusCode = err.statusCode || 500;

    return res.status(statusCode).json({
        success: false,
        message: statusCode >= 500
            ? "Internal server error"
            : err.message,
    });
};

module.exports = errorMiddleware;
