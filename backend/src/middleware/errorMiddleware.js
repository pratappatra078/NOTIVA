
const errorMiddleware = (err, req, res, next) => {
    let statusCode = err.statusCode || 500;
    let message = err.message || "Internal Server Error";

    // 1. Mongoose CastError
    if (err.name === "CastError") {
        statusCode = 400;
        message = "Invalid resource ID.";
    }

    // 2. Mongoose ValidationError
    if (err.name === "ValidationError") {
        statusCode = 400;
        message = Object.values(err.errors)
            .map(error => error.message)
            .join(", ");
    }

    // 3. MongoDB Duplicate Key Error
    if (err.code === 11000) {
        statusCode = 409;
        const field = Object.keys(err.keyValue || {})[0];
        message = field
            ? `${field} already exists.`
            : "Duplicate value already exists.";
    }

    // 4. Unexpected server errors
    if (statusCode === 500) {
        message = "Internal Server Error";
    }

    // 5. Development-only error details
    const response = {
        success: false,
        message
    };

    if (process.env.NODE_ENV === "development") {
        response.stack = err.stack;
    }

    return res.status(statusCode).json(response);
};

module.exports = errorMiddleware;
