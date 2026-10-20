const express = require("express")
const router = express.Router();

const protect = require("../middleware/auth.middleware.js")

const { 
    createNote,
    getNotes,
    updateNote,
    deleteNote, 
} = require("../controllers/note.controller.js")

// authenticate every notes request
router.use(protect);

router.post("/",createNote);
router.get("/",getNotes)
router.patch("/:id",updateNote)
router.delete("/:id",deleteNote)

module.exports = router;