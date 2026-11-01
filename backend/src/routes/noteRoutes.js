const express = require("express")
const router = express.Router();


// Import all controllers
const {
    createNote,
    getAllNotes,
} = require("../controllers/noteController.js")

// Import middleware
const authMiddleware = require("../middleware/authMiddleware.js")

// Protected routes
router.post("/",authMiddleware,createNote);
router.get("/",authMiddleware,getAllNotes);

module.exports = router