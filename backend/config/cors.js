const { getCorsOrigins } = require("./env");

/**
 * Builds a matcher for one entry of the CORS allow-list.
 *
 * An entry is either an exact origin ("https://notiva.vercel.app") or a
 * pattern containing "*" ("https://*.vercel.app"), which matches any
 * sub-domain. The wildcard covers Vercel preview deployments, whose URLs
 * change on every push.
 */
function toMatcher(pattern) {
    if (!pattern.includes("*")) {
        return (origin) => origin === pattern;
    }

    const source = pattern
        .split("*")
        .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
        .join("[^.]+(?:\\.[^.]+)*");

    const regex = new RegExp(`^${source}$`);

    return (origin) => regex.test(origin);
}

/**
 * Decides whether a request origin may talk to the API.
 */
function isOriginAllowed(origin, allowedOrigins) {
    if (!origin) {
        // Same-origin and non-browser callers (curl, uptime checks).
        return true;
    }

    return allowedOrigins.some((pattern) => {
        if (pattern === "*") {
            return true;
        }

        return toMatcher(pattern)(origin);
    });
}

/**
 * Builds the options object handed to the cors middleware.
 */
function buildCorsOptions(env) {
    const allowedOrigins = getCorsOrigins(env);

    return {
        origin(origin, callback) {
            if (isOriginAllowed(origin, allowedOrigins)) {
                return callback(null, true);
            }

            // Reject with 403 rather than letting the error bubble up as a
            // generic 500, so a blocked origin is reported accurately.
            const error = new Error(`Origin ${origin} is not allowed by CORS`);
            error.status = 403;
            error.code = "CORS_REJECTED";

            return callback(error);
        },
        methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
        credentials: true,
    };
}

module.exports = { buildCorsOptions, isOriginAllowed, toMatcher };
