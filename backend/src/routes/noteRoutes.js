const express = require("express")
const router = express.Router();


// Import all controllers
const {
    createNote,
    getAllNotes,
    getNoteById,
    updateNote,
    deleteNote,
    getTrshNotes
} = require("../controllers/noteController.js")

// Import middleware
const authMiddleware = require("../middleware/authMiddleware.js")

// Protected routes
router.post("/",authMiddleware,createNote);
router.get("/",authMiddleware,getAllNotes);
router.get("/trash",authMiddleware,getTrshNotes)

router.get("/:id",authMiddleware,getNoteById);

router.put("/:id",authMiddleware,updateNote);
router.delete("/:id",authMiddleware,deleteNote);

module.exports = router