const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const mongoose = require("mongoose");

const { getEnv, getCorsOrigins } = require("./config/env");
const { sanitizeBody } = require("./middleware/sanitize.middleware");
const { notFound, errorHandler } = require("./middleware/error.middleware");

const authRouter = require("./routes/auth.route");
const noteRouter = require("./routes/note.route");

function createApp() {
    const env = getEnv();
    const isTest = env.NODE_ENV === "test";
    const app = express();

    app.set("trust proxy", 1);

    app.use(
        helmet({
            crossOriginResourcePolicy: { policy: "cross-origin" },
        })
    );

    const allowedOrigins = getCorsOrigins(env);

    app.use(
        cors({
            origin(origin, callback) {
                // Allow same-origin/non-browser callers (curl, health checks).
                if (!origin) {
                    return callback(null, true);
                }

                if (allowedOrigins.includes(origin)) {
                    return callback(null, true);
                }

                return callback(new Error(`Origin ${origin} is not allowed by CORS`));
            },
            methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
            credentials: true,
        })
    );

    app.use(express.json({ limit: "100kb" }));
    app.use(express.urlencoded({ extended: true, limit: "100kb" }));
    app.use(sanitizeBody);

    if (!isTest) {
        app.use(morgan("dev"));
    }

    // Throttling — brute-force protection on the auth endpoints.
    const windowMinutes = Number(env.RATE_LIMIT_WINDOW_MINUTES) || 15;
    const apiLimiter = rateLimit({
        windowMs: windowMinutes * 60 * 1000,
        max: Number(env.RATE_LIMIT_MAX) || 300,
        standardHeaders: "draft-7",
        legacyHeaders: false,
        message: { message: "Too many requests. Please try again later.", code: "RATE_LIMITED" },
    });

    const authLimiter = rateLimit({
        windowMs: windowMinutes * 60 * 1000,
        max: Number(env.AUTH_RATE_LIMIT_MAX) || 20,
        standardHeaders: "draft-7",
        legacyHeaders: false,
        skipSuccessfulRequests: true,
        message: {
            message: "Too many authentication attempts. Please try again later.",
            code: "RATE_LIMITED",
        },
    });

    app.use("/api", apiLimiter);
    app.use("/api/auth", authLimiter);

    app.get("/", (req, res) => {
        res.json({
            message: "Welcome to the NOTIVA API!",
            docs: "/api/health",
        });
    });

    app.get("/api/health", (req, res) => {
        const dbStates = ["disconnected", "connected", "connecting", "disconnecting"];

        res.status(200).json({
            status: "OK",
            message: "NOTIVA backend is running.",
            database: dbStates[mongoose.connection.readyState] || "unknown",
            uptime: Math.round(process.uptime()),
            timestamp: new Date().toISOString(),
        });
    });

    app.use("/api/auth", authRouter);
    app.use("/api/notes", noteRouter);

    app.use(notFound);
    app.use(errorHandler);

    return app;
}

module.exports = createApp;
module.exports.createApp = createApp;
