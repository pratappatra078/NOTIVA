const User = require("../models/User.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const ApiResponse = require("../utils/ApiResponse.js");
const logger = require("../utils/logger.js");

// Register User
const registerUser = async (req, res) => {
    try {
        const { name, email, password, dateOfBirth } = req.body;

        // Validate required fields
        if (!name || !email || !password) {
            return res.status(400).json(
                new ApiResponse(400, "All fields are required.")
            );
        }

        // Validate name
        if (typeof name !== "string" || name.trim().length < 2) {
            return res.status(400).json(
                new ApiResponse(400, "Name must contain at least 2 characters.")
            );
        }

        // Validate password
        if (typeof password !== "string" || password.length < 8) {
            return res.status(400).json(
                new ApiResponse(400, "Password must be at least 8 characters.")
            );
        }

        // Normalize email
        const normalizedEmail = email.trim().toLowerCase();

        // Check existing user
        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(409).json(
                new ApiResponse(409, "Email already exists.")
            );
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Parse optional date of birth
        let parsedDob = null;
        if (dateOfBirth) {
            const dobDate = new Date(dateOfBirth);
            if (Number.isNaN(dobDate.getTime()) || dobDate > new Date()) {
                return res.status(400).json(
                    new ApiResponse(400, "Please provide a valid date of birth.")
                );
            }
            parsedDob = dobDate;
        }

        // Create user
        const user = await User.create({
            name: name.trim(),
            email: normalizedEmail,
            password: hashedPassword,
            dateOfBirth: parsedDob
        });

        // Success response
        return res.status(201).json(
            new ApiResponse(201, "User registered successfully.", {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    dateOfBirth: user.dateOfBirth,
                    createdAt: user.createdAt
                }
            })
        );

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json(
                new ApiResponse(409, "Email already exists.")
            );
        }

        logger.error("Registration error:", error);

        return res.status(500).json(
            new ApiResponse(500, "Internal server error.")
        );
    }
};


// Login User
const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate required fields
        if (!email || !password) {
            return res.status(400).json(
                new ApiResponse(400, "Email and password are required.")
            );
        }

        // Normalize email
        const normalizedEmail = email.trim().toLowerCase();

        // Find user
        const user = await User.findOne({
            email: normalizedEmail
        }).select("+password");

        if (!user) {
            return res.status(401).json(
                new ApiResponse(401, "Invalid email or password.")
            );
        }

        // Compare password
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json(
                new ApiResponse(401, "Invalid email or password.")
            );
        }

        // Generate JWT
        const token = jwt.sign(
            { userId: user._id },
            process.env.JWT_SECRET,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "1d"
            }
        );

        // Set HTTP-only cookie
        res.cookie("token", token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            maxAge: 24 * 60 * 60 * 1000
        });

        // Success response
        return res.status(200).json(
            new ApiResponse(200, "Login successful.", {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email
                }
            })
        );

    } catch (error) {
        logger.error("Login error:", error);

        return res.status(500).json(
            new ApiResponse(500, "Internal server error.")
        );
    }
};


// Logout User
const logoutUser = async (req, res) => {
    try {
        res.clearCookie("token", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax"
        });

        return res.status(200).json(
            new ApiResponse(200, "Logout successful.")
        );

    } catch (error) {
        logger.error("Logout error:", error);

        return res.status(500).json(
            new ApiResponse(500, "Logout operation failed.")
        );
    }
};


// Get Current User
const getCurrentUser = async (req, res) => {
    try {
        const user = await User.findById(req.user.userId);

        if (!user) {
            return res.status(404).json(
                new ApiResponse(404, "User not found.")
            );
        }

        return res.status(200).json(
            new ApiResponse(200, "User fetched successfully.", {
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    dateOfBirth: user.dateOfBirth,
                    createdAt: user.createdAt
                }
            })
        );

    } catch (error) {
        logger.error("Get current user error:", error);

        return res.status(500).json(
            new ApiResponse(500, "Unable to fetch user information.")
        );
    }
};


module.exports = {
    registerUser,
    loginUser,
    logoutUser,
    getCurrentUser
};
