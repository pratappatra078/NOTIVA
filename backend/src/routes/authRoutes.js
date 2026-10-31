const express = require("express")
const router = express.Router();


// Import register controller here
const { 
    registerUser,
    loginUser, 
    logoutUser,
    getCurrentUser 
} = require("../controllers/authController.js")

const authMiddleware = require("../middleware/authMiddleware.js")

// Public route
router.post("/register",registerUser);
router.post("/login",loginUser);
router.post("/logout",logoutUser);

// Protected routes
router.get("/me",authMiddleware,getCurrentUser);

module.exports = router;