const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/auth.middleware");
const {
    register,
    login,
    getCurrentUser,
    updateProfile,
} = require("../controllers/auth.controller");

// Public routes
router.post("/register", register);
router.post("/login", login);

// Protected routes
router.get("/me", protect, getCurrentUser);
router.patch("/me", protect, updateProfile);

module.exports = router;
