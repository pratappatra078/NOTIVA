const express = require("express");
const router = express.Router();

const { protect } = require("../middleware/auth.middleware");
const {
    createNote,
    getNotes,
    getNoteById,
    updateNote,
    deleteNote,
    getNoteStats,
} = require("../controllers/note.controller");

// Every notes request must be authenticated.
router.use(protect);

router.post("/", createNote);
router.get("/", getNotes);
router.get("/stats", getNoteStats);
router.get("/:id", getNoteById);
router.patch("/:id", updateNote);
router.delete("/:id", deleteNote);

module.exports = router;
