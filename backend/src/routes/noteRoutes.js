const express = require("express")
const router = express.Router();


// Import all controllers
const {
    createNote,
} = require("../controllers/noteController.js")

// Import middleware
const authMiddleware = require("../middleware/authMiddleware.js")

// Protected routes
router.post("/",authMiddleware,createNote);

module.exports = router