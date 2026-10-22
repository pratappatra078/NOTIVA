const User = require("../models/User.model");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { getEnv } = require("../config/env");
const {
    validateRegisterPayload,
    validateLoginPayload,
    normalizeEmail,
} = require("../utils/validators");

const BCRYPT_ROUNDS = 12;

/** Strips internal fields so the client only receives what it needs. */
function toPublicUser(user) {
    return {
        id: user._id.toString(),
        name: user.name,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: user.createdAt,
    };
}

function signToken(user) {
    return jwt.sign(
        {
            userId: user._id.toString(),
            role: user.role,
        },
        getEnv().JWT_SECRET,
        { expiresIn: getEnv().JWT_EXPIRES_IN, algorithm: "HS256" }
    );
}

/**
 * POST /api/auth/register
 */
exports.register = async (req, res) => {
    try {
        const { valid, errors, value } = validateRegisterPayload(req.body);

        if (!valid) {
            return res.status(400).json({
                message: "Please fix the highlighted fields.",
                code: "VALIDATION_ERROR",
                errors,
            });
        }

        const { name, username, email, password } = value;

        const existingUser = await User.findOne({
            $or: [{ email }, { username }],
        });

        if (existingUser) {
            const field = existingUser.email === email ? "email" : "username";

            return res.status(409).json({
                message: `Email or username already exists.`,
                code: "DUPLICATE_KEY",
                errors: { [field]: `This ${field} is already taken.` },
            });
        }

        const hashedPassword = await bcrypt.hash(password, BCRYPT_ROUNDS);

        const user = await User.create({
            name,
            username,
            email,
            password: hashedPassword,
        });

        return res.status(201).json({
            message: "Registration successful",
            user: toPublicUser(user),
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Email or username already exists.",
                code: "DUPLICATE_KEY",
            });
        }

        console.error("Registration error:", error.message);

        return res.status(500).json({
            message: "Server error during registration",
            code: "SERVER_ERROR",
        });
    }
};

/**
 * POST /api/auth/login
 */
exports.login = async (req, res) => {
    try {
        const { valid, errors, value } = validateLoginPayload(req.body);

        if (!valid) {
            return res.status(400).json({
                message: "Email and password are required.",
                code: "VALIDATION_ERROR",
                errors,
            });
        }

        const { email, password } = value;

        const user = await User.findOne({ email }).select("+password");

        // Always run a bcrypt comparison so the response time does not reveal
        // whether the email exists.
        const hash = user ? user.password : "$2a$12$invalidinvalidinvalidinvalidinvalidinvalidinvalidinvalidi";
        const isMatch = await bcrypt.compare(password, hash);

        if (!user || !isMatch) {
            return res.status(401).json({
                message: "Invalid email or password",
                code: "INVALID_CREDENTIALS",
            });
        }

        const token = signToken(user);

        return res.status(200).json({
            message: "Login successful",
            token,
            user: toPublicUser(user),
        });
    } catch (error) {
        console.error("Login error:", error.message);

        return res.status(500).json({
            message: "Server error during login",
            code: "SERVER_ERROR",
        });
    }
};

/**
 * GET /api/auth/me — returns the profile of the currently authenticated user.
 */
exports.getCurrentUser = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.status(404).json({
                message: "User no longer exists.",
                code: "USER_NOT_FOUND",
            });
        }

        return res.status(200).json({
            message: "Authenticated successfully.",
            user: toPublicUser(user),
        });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(401).json({
                message: "Invalid or expired token",
                code: "INVALID_TOKEN",
            });
        }

        console.error("Get current user error:", error.message);

        return res.status(500).json({
            message: "Server error while loading your profile",
            code: "SERVER_ERROR",
        });
    }
};

/**
 * PATCH /api/auth/me — lets the user update their own profile details.
 */
exports.updateProfile = async (req, res) => {
    try {
        const updates = {};

        if (typeof req.body.name === "string") {
            const name = req.body.name.trim();

            if (name.length < 2 || name.length > 80) {
                return res.status(400).json({
                    message: "Please fix the highlighted fields.",
                    code: "VALIDATION_ERROR",
                    errors: { name: "Name must be between 2 and 80 characters." },
                });
            }

            updates.name = name;
        }

        if (typeof req.body.username === "string") {
            const username = req.body.username.trim().toLowerCase();

            if (!/^[a-z0-9._-]{3,30}$/.test(username)) {
                return res.status(400).json({
                    message: "Please fix the highlighted fields.",
                    code: "VALIDATION_ERROR",
                    errors: {
                        username:
                            "Username must be 3-30 characters and may only contain letters, numbers, dots, dashes or underscores.",
                    },
                });
            }

            const taken = await User.findOne({ username, _id: { $ne: req.user.userId } });

            if (taken) {
                return res.status(409).json({
                    message: "Username already exists.",
                    code: "DUPLICATE_KEY",
                    errors: { username: "This username is already taken." },
                });
            }

            updates.username = username;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "Nothing to update.",
                code: "VALIDATION_ERROR",
                errors: { profile: "Provide a name or username to update." },
            });
        }

        const user = await User.findByIdAndUpdate(
            req.user.userId,
            { $set: updates },
            { returnDocument: "after", runValidators: true }
        );

        if (!user) {
            return res.status(404).json({
                message: "User not found",
                code: "USER_NOT_FOUND",
            });
        }

        return res.status(200).json({
            message: "Profile updated successfully",
            user: toPublicUser(user),
        });
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "Username already exists.",
                code: "DUPLICATE_KEY",
            });
        }

        console.error("Update profile error:", error.message);

        return res.status(500).json({
            message: "Server error while updating your profile",
            code: "SERVER_ERROR",
        });
    }
};

module.exports = {
    register: exports.register,
    login: exports.login,
    getCurrentUser: exports.getCurrentUser,
    updateProfile: exports.updateProfile,
    toPublicUser,
    signToken,
    normalizeEmail,
};
