const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");

const { getOne, getDbType } = require("./db");
const authRouter = require("./routes/auth");
const notesRouter = require("./routes/notes");

function createApp() {
    const app = express();
    const isTest = process.env.NODE_ENV === "test";

    // Trust Render / reverse-proxy headers so rate limiting uses the real client IP.
    app.set("trust proxy", 1);

    app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));

    const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:5173")
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean);

    app.use(
        cors({
            origin(origin, callback) {
                if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes("*")) {
                    return callback(null, true);
                }
                return callback(new Error("CORS origin not allowed"));
            },
            credentials: true,
        })
    );

    app.use(express.json({ limit: "200kb" }));

    if (!isTest) {
        app.use(morgan("dev"));
    }

    const authLimiter = rateLimit({
        windowMs: 15 * 60 * 1000,
        max: 50,
        standardHeaders: "draft-7",
        legacyHeaders: false,
        skipSuccessfulRequests: true,
        message: { message: "Too many auth attempts. Please wait a few minutes." },
    });

    app.get("/", (req, res) => {
        res.json({ message: "NOTIVA SQL API is running", health: "/api/health" });
    });

    app.get("/api/health", async (req, res) => {
        try {
            await getOne("SELECT 1");
            res.json({ status: "OK", database: getDbType() });
        } catch (err) {
            res.status(500).json({ status: "ERROR", message: err.message });
        }
    });

    app.use("/api/auth", isTest ? authRouter : authLimiter, authRouter);
    app.use("/api/notes", notesRouter);

    app.use((req, res) => {
        res.status(404).json({ message: `Route ${req.originalUrl} not found.` });
    });

    app.use((err, req, res, next) => {
        console.error(err.message);
        res.status(err.status || 500).json({ message: err.message || "Internal server error." });
    });

    return app;
}

module.exports = createApp;
