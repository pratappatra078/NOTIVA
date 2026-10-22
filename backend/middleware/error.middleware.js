/**
 * Centralised error handling. Every failure leaves the API as JSON so clients
 * never receive Express' default HTML error page.
 */
const notFound = (req, res) => {
    res.status(404).json({
        message: `Route not found: ${req.method} ${req.originalUrl}`,
        code: "NOT_FOUND",
    });
};

// eslint-disable-next-line no-unused-vars
const errorHandler = (error, req, res, next) => {
    let status = error.status || error.statusCode || 500;
    let message = error.message || "Something went wrong.";
    let code = error.code || "SERVER_ERROR";

    if (error.name === "ValidationError" && error.errors) {
        status = 400;
        code = "VALIDATION_ERROR";
        message = "Validation failed.";
    }

    if (error.name === "CastError") {
        status = 400;
        code = "INVALID_ID";
        message = "Invalid resource identifier.";
    }

    if (error.code === 11000) {
        status = 409;
        code = "DUPLICATE_KEY";
        message = "Email or username already exists.";
    }

    if (status >= 500) {
        console.error("Unhandled server error:", error);
    }

    const body = {
        message: status >= 500 && process.env.NODE_ENV === "production"
            ? "Something went wrong."
            : message,
        code,
    };

    if (error.name === "ValidationError" && error.errors) {
        body.errors = Object.fromEntries(
            Object.entries(error.errors).map(([field, detail]) => [field, detail.message])
        );
    }

    res.status(status).json(body);
};

/**
 * Wraps an async route handler so rejected promises reach the error handler
 * instead of hanging the request.
 */
const asyncHandler = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

module.exports = { notFound, errorHandler, asyncHandler };
