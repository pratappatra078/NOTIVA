const jwt = require("jsonwebtoken");

function getJwtSecret() {
    if (process.env.JWT_SECRET) {
        return process.env.JWT_SECRET;
    }
    if (process.env.NODE_ENV === "production") {
        throw new Error("JWT_SECRET environment variable is required in production.");
    }
    return "dev-only-secret-change-in-production";
}

function signAuthToken(user) {
    return jwt.sign(
        { userId: user.id, email: user.email },
        getJwtSecret(),
        { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
    );
}

/**
 * Verifies the Bearer JWT and attaches `req.user` (`{ id, email }`).
 */
function requireAuth(req, res, next) {
    const header = req.headers.authorization || "";
    const token = header.startsWith("Bearer ") ? header.slice(7).trim() : null;

    if (!token) {
        return res.status(401).json({ message: "Please sign in to continue." });
    }

    try {
        const decoded = jwt.verify(token, getJwtSecret());
        req.user = { id: decoded.userId, email: decoded.email };
        next();
    } catch {
        return res.status(401).json({ message: "Session expired. Please sign in again." });
    }
}

module.exports = { requireAuth, signAuthToken, getJwtSecret };
