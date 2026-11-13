const express = require("express")
const router = express.Router();


// Import all controllers
const {
    createNote,
    getAllNotes,
    getNoteById,
    updateNote,
    deleteNote,
    getTrshNotes,
    restoreNote,
    permanentDeleteNote,
    searchNotes,
    togglePinNote,
    getPinnedNotes,
    updateNoteTags,
    getNotesByTag,
    bulkDeleteNotes,
    bulkRestoreNotes,
    getNotesStats,
    duplicateNote,
    exportNote

} = require("../controllers/noteController.js")

// Import middleware
const authMiddleware = require("../middleware/authMiddleware.js")
const validateNote = require("../middleware/validateNote.js");
const validateUpdateNote = require("../middleware/validateUpdateNote.js");

// Protected routes
router.post("/",authMiddleware,validateNote,createNote);
router.get("/",authMiddleware,getAllNotes);
router.get("/trash",authMiddleware,getTrshNotes)
router.get("/search",authMiddleware,searchNotes);
router.get("/pinned",authMiddleware,getPinnedNotes);
router.patch("/bulk-delete",authMiddleware,bulkDeleteNotes)
router.patch("/bulk-restore",authMiddleware,bulkRestoreNotes)
router.get("/stats",authMiddleware,getNotesStats);

router.get("/tag/:tag",authMiddleware,getNotesByTag);
router.get("/:id",authMiddleware,getNoteById);
router.get("/api/notes/:id/duplicates",authMiddleware,duplicateNote);
router.put("/:id",authMiddleware,validateUpdateNote,updateNote);
router.delete("/:id",authMiddleware,deleteNote);
router.patch("/:id/restore",authMiddleware,restoreNote);
router.delete("/:id/permanent",authMiddleware,permanentDeleteNote);
router.post("/:id/pin",authMiddleware,togglePinNote)
router.patch("/:id/tags",authMiddleware,updateNoteTags)
router.post("/:id/duplicate",authMiddleware,duplicateNote)
router.get("/:id/export",authMiddleware,exportNote)

module.exports = router