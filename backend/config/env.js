require("dotenv").config();

const DEFAULTS = {
    PORT: "5000",
    NODE_ENV: "development",
    JWT_EXPIRES_IN: "1d",
    CORS_ORIGINS: "http://localhost:5173",
    RATE_LIMIT_WINDOW_MINUTES: "15",
    RATE_LIMIT_MAX: "300",
    AUTH_RATE_LIMIT_MAX: "20",
};

const REQUIRED_KEYS = ["MONGODB_URI", "JWT_SECRET"];

function getEnv() {
    const env = { ...DEFAULTS };

    for (const key of Object.keys(DEFAULTS)) {
        if (process.env[key]) {
            env[key] = process.env[key];
        }
    }

    // Variables that have no sensible default are read straight from the process.
    env.MONGODB_URI = process.env.MONGODB_URI;
    env.JWT_SECRET = process.env.JWT_SECRET;
    env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || DEFAULTS.JWT_EXPIRES_IN;
    env.PORT = Number(env.PORT);

    return env;
}

/**
 * Fails fast with an actionable message instead of letting the server boot
 * with a missing secret and reject every request with a misleading 401.
 */
function validateEnv(env = getEnv()) {
    const problems = [];

    for (const key of REQUIRED_KEYS) {
        if (!env[key] || String(env[key]).trim() === "") {
            problems.push(`${key} is missing`);
        }
    }

    if (env.JWT_SECRET && env.JWT_SECRET.length < 32) {
        problems.push("JWT_SECRET must be at least 32 characters long");
    }

    if (Number.isNaN(env.PORT) || env.PORT < 1 || env.PORT > 65535) {
        problems.push("PORT must be a number between 1 and 65535");
    }

    if (problems.length > 0) {
        const error = new Error(
            `Invalid environment configuration:\n  - ${problems.join("\n  - ")}\n` +
            "Copy backend/.env.example to backend/.env and fill in the missing values."
        );
        error.code = "ENV_VALIDATION_FAILED";
        throw error;
    }

    return env;
}

function getCorsOrigins(env = getEnv()) {
    return env.CORS_ORIGINS.split(",")
        .map((origin) => origin.trim())
        .filter(Boolean);
}

module.exports = { getEnv, validateEnv, getCorsOrigins, DEFAULTS, REQUIRED_KEYS };
