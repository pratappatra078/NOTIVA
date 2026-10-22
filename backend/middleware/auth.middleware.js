const jwt = require("jsonwebtoken");
const { getEnv } = require("../config/env");

/**
 * Requires a `Authorization: Bearer <token>` header and exposes the decoded
 * payload on `req.user`. The user is *not* looked up in the database here —
 * every route that needs profile data fetches it explicitly.
 */
const protect = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader) {
        return res.status(401).json({
            message: "Authentication required.",
            code: "NO_TOKEN",
        });
    }

    const [scheme, token] = authHeader.split(" ");

    if (!scheme || scheme.toLowerCase() !== "bearer" || !token) {
        return res.status(401).json({
            message: "Invalid authorization header. Expected 'Bearer <token>'.",
            code: "INVALID_TOKEN",
        });
    }

    try {
        const decoded = jwt.verify(token, getEnv().JWT_SECRET, {
            algorithms: ["HS256"],
        });

        req.user = {
            userId: decoded.userId,
            role: decoded.role,
        };

        return next();
    } catch (error) {
        const code = error.name === "TokenExpiredError" ? "TOKEN_EXPIRED" : "INVALID_TOKEN";

        return res.status(401).json({
            message:
                code === "TOKEN_EXPIRED"
                    ? "Your session has expired. Please sign in again."
                    : "Invalid or expired token",
            code,
        });
    }
};

/**
 * Restricts a route to a set of roles. Kept generic even though only the
 * "user" role is issued today, so admin-only routes can be added later.
 */
const authorize = (...roles) => (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
        return res.status(403).json({
            message: "You do not have permission to perform this action.",
            code: "FORBIDDEN",
        });
    }

    return next();
};

module.exports = protect;
module.exports.protect = protect;
module.exports.authorize = authorize;
