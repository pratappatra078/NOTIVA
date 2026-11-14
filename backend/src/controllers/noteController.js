const Note = require("../models/Note.js");
const mongoose = require("mongoose");

const ApiError = require("../utils/ApiError.js");
const ApiResponse = require("../utils/ApiResponse.js");
const asyncHandler = require("../utils/asyncHandler.js");


// 1. Create Note
const createNote = asyncHandler(async (req, res) => {
    const { title, content, color, tags } = req.body;
    const userId = req.user.userId;

    if (!title || typeof title !== "string" || !title.trim()) {
        throw new ApiError(400, "Title is required.");
    }

    const note = await Note.create({
        userId,
        title: title.trim(),
        content,
        color,
        tags
    });

    return res.status(201).json(
        new ApiResponse(201, "Note created successfully.", note)
    );
});


// 2. Get All Notes
const getAllNotes = asyncHandler(async (req, res) => {
    let {
        page = 1,
        limit = 10,
        sort = "updated",
        pinned,
        color,
        tag
    } = req.query;

    page = Number(page);
    limit = Number(limit);

    // Validate pagination
    if (
        !Number.isInteger(page) || page < 1 ||
        !Number.isInteger(limit) || limit < 1 || limit > 100
    ) {
        throw new ApiError(400, "Invalid pagination parameters.");
    }

    // Validate sorting
    const allowedSorts = ["latest", "oldest", "updated"];

    if (!allowedSorts.includes(sort)) {
        throw new ApiError(400, "Invalid sort operation.");
    }

    // Build dynamic filter
    const filter = {
        userId: req.user.userId,
        isDeleted: false
    };

    if (pinned !== undefined) {
        if (pinned !== "true" && pinned !== "false") {
            throw new ApiError(400, "Invalid pinned value.");
        }

        filter.isPinned = pinned === "true";
    }

    if (color) filter.color = color;
    if (tag) filter.tags = tag;

    // Configure sorting
    let sortOption = { updatedAt: -1 };

    if (sort === "latest") {
        sortOption = { createdAt: -1 };
    } else if (sort === "oldest") {
        sortOption = { createdAt: 1 };
    }

    const skip = (page - 1) * limit;

    // Fetch notes and count in parallel
    const [notes, totalNotes] = await Promise.all([
        Note.find(filter)
            .select("title content tags color isPinned createdAt updatedAt")
            .sort(sortOption)
            .skip(skip)
            .limit(limit)
            .lean(),

        Note.countDocuments(filter)
    ]);

    const totalPages = Math.ceil(totalNotes / limit);

    return res.status(200).json(
        new ApiResponse(200, "Notes fetched successfully.", {
            pagination: {
                currentPage: page,
                limit,
                totalNotes,
                totalPages,
                hasNextPage: page < totalPages,
                hasPrevPage: page > 1
            },
            filters: {
                sort,
                pinned: pinned ?? null,
                color: color ?? null,
                tag: tag ?? null
            },
            notes
        })
    );
});


// 3. Get Single Note
const getNoteById = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const note = await Note.findOne({
        _id: id,
        userId: req.user.userId,
        isDeleted: false
    }).lean();

    if (!note) {
        throw new ApiError(404, "Note not found.");
    }

    return res.status(200).json(
        new ApiResponse(200, "Note fetched successfully.", note)
    );
});


// 4. Update Note
const updateNote = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { title, content, color, tags } = req.body;

    if (
        title !== undefined &&
        (typeof title !== "string" || title.trim() === "")
    ) {
        throw new ApiError(400, "Title cannot be empty.");
    }

    const updates = {};

    if (title !== undefined) updates.title = title.trim();
    if (content !== undefined) updates.content = content;
    if (color !== undefined) updates.color = color;
    if (tags !== undefined) updates.tags = tags;

    const note = await Note.findOneAndUpdate(
        {
            _id: id,
            userId: req.user.userId,
            isDeleted: false
        },
        {
            $set: updates
        },
        {
            new: true,
            runValidators: true
        }
    );

    if (!note) {
        throw new ApiError(404, "Note not found.");
    }

    return res.status(200).json(
        new ApiResponse(200, "Note updated successfully.", note)
    );
});


// 5. Soft Delete Note
const deleteNote = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const note = await Note.findOneAndUpdate(
        {
            _id: id,
            userId: req.user.userId,
            isDeleted: false
        },
        {
            $set: {
                isDeleted: true,
                deletedAt: new Date()
            }
        },
        {
            returnDocument: "after",
            runValidators: true
        }
    );

    if (!note) {
        throw new ApiError(404, "Note not found.");
    }

    return res.status(200).json(
        new ApiResponse(200, "Note moved to trash successfully.")
    );
});


// 6. Get All Trashed Notes
const getTrshNotes = asyncHandler(async (req, res) => {
    const notes = await Note.find({
        userId: req.user.userId,
        isDeleted: true
    }).select("title content tags color isPinned deletedAt createdAt updatedAt")
    .sort({ deletedAt: -1 })
    .lean();

    return res.status(200).json(
        new ApiResponse(200, "Trash notes fetched successfully.", {
            totalNotes: notes.length,
            notes
        })
    );
});

// 7. Restore Note
const restoreNote = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const note = await Note.findOneAndUpdate(
        {
            _id: id,
            userId: req.user.userId,
            isDeleted: true
        },
        {
            $set: {
                isDeleted: false,
                deletedAt: null
            }
        },
        {
            returnDocument: "after",
            runValidators: true
        }
    );

    if (!note) {
        throw new ApiError(404, "Trashed note not found.");
    }

    return res.status(200).json(
        new ApiResponse(200, "Note restored successfully.", note)
    );
});


// 8. Permanently Delete Note
const permanentDeleteNote = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const note = await Note.findOneAndDelete({
        _id: id,
        userId: req.user.userId,
        isDeleted: true
    });

    if (!note) {
        throw new ApiError(404, "Trashed note not found.");
    }

    return res.status(200).json(
        new ApiResponse(200, "Note permanently deleted.")
    );
});


// 9. Search Notes
const searchNotes = asyncHandler(async (req, res) => {
    const { q } = req.query;

    if (!q || !q.trim()) {
        throw new ApiError(400, "Search query is required.");
    }

    const searchTerm = q.trim();

    const notes = await Note.find({
        userId: req.user.userId,
        isDeleted: false,
        $or: [
            {
                title: {
                    $regex: searchTerm,
                    $options: "i"
                }
            },
            {
                content: {
                    $regex: searchTerm,
                    $options: "i"
                }
            }
        ]
    }).select("title content tags color isPinned createdAt updatedAt")
    .sort({ updatedAt: -1 })
    .lean()

    return res.status(200).json(
        new ApiResponse(200, "Notes search completed successfully.", {
            totalNotes: notes.length,
            notes
        })
    );
});


// 10. Toggle Pin Note
const togglePinNote = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const existingNote = await Note.findOne({
        _id: id,
        userId: req.user.userId,
        isDeleted: false
    });

    if (!existingNote) {
        throw new ApiError(404, "Note not found.");
    }

    const note = await Note.findOneAndUpdate(
        {
            _id: id,
            userId: req.user.userId,
            isDeleted: false
        },
        {
            $set: {
                isPinned: !existingNote.isPinned
            }
        },
        {
            returnDocument: "after",
            runValidators: true
        }
    );

    return res.status(200).json(
        new ApiResponse(
            200,
            note.isPinned
                ? "Note pinned successfully."
                : "Note unpinned successfully.",
            note
        )
    );
});


// 11. Get Pinned Notes
const getPinnedNotes = asyncHandler(async (req, res) => {
    const notes = await Note.find({
        userId: req.user.userId,
        isDeleted: false,
        isPinned: true
    })
    .select("title content tags color isPinned createdAt updatedAt")
    .sort({ updatedAt: -1 })
    .lean()

    return res.status(200).json(
        new ApiResponse(200, "Pinned notes fetched successfully.", {
            totalNotes: notes.length,
            notes
        })
    );
});


// 12. Update Note Tags
const updateNoteTags = asyncHandler(async (req, res) => {
    const { id } = req.params;
    const { tags } = req.body;

    if (
        !Array.isArray(tags) ||
        !tags.every(tag => typeof tag === "string")
    ) {
        throw new ApiError(400, "Tags must be an array of strings.");
    }

    const note = await Note.findOneAndUpdate(
        {
            _id: id,
            userId: req.user.userId,
            isDeleted: false
        },
        {
            $set: { tags }
        },
        {
            returnDocument: "after",
            runValidators: true
        }
    );

    if (!note) {
        throw new ApiError(404, "Note not found.");
    }

    return res.status(200).json(
        new ApiResponse(200, "Note tags updated successfully.", note)
    );
});


// 13. Get Notes By Tag
const getNotesByTag = asyncHandler(async (req, res) => {
    const { tag } = req.params;

    if (!tag || !tag.trim()) {
        throw new ApiError(400, "Tag is required.");
    }

    const notes = await Note.find({
        userId: req.user.userId,
        tags: tag.trim(),
        isDeleted: false
    }).select("title content tags color isPinned createdAt updatedAt")
    .sort({ updatedAt: -1 })
    .lean();

    return res.status(200).json(
        new ApiResponse(200, "Notes fetched successfully.", {
            totalNotes: notes.length,
            notes
        })
    );
});


// 14. Bulk Delete Notes
const bulkDeleteNotes = asyncHandler(async (req, res) => {
    const { noteIds } = req.body;

    if (!Array.isArray(noteIds) || noteIds.length === 0) {
        throw new ApiError(400, "Note IDs must be a non-empty array.");
    }

    const result = await Note.updateMany(
        {
            _id: { $in: noteIds },
            userId: req.user.userId,
            isDeleted: false
        },
        {
            $set: {
                isDeleted: true,
                deletedAt: new Date()
            }
        }
    );

    return res.status(200).json(
        new ApiResponse(200, "Multiple notes deleted successfully.", {
            deletedCount: result.modifiedCount
        })
    );
});


// 15. Bulk Restore Notes
const bulkRestoreNotes = asyncHandler(async (req, res) => {
    const { noteIds } = req.body;

    if (!Array.isArray(noteIds) || noteIds.length === 0) {
        throw new ApiError(400, "Note IDs must be a non-empty array.");
    }

    const result = await Note.updateMany(
        {
            _id: { $in: noteIds },
            userId: req.user.userId,
            isDeleted: true
        },
        {
            $set: {
                isDeleted: false,
                deletedAt: null
            }
        }
    );

    return res.status(200).json(
        new ApiResponse(200, "Multiple notes restored successfully.", {
            restoreCount: result.modifiedCount
        })
    );
});


// 16. Get Notes Statistics
const getNotesStats = asyncHandler(async (req, res) => {
    const userId = req.user.userId;

    const totalNotes = await Note.countDocuments({
        userId,
        isDeleted: false
    });

    const totalPinned = await Note.countDocuments({
        userId,
        isDeleted: false,
        isPinned: true
    });

    const totalTrashed = await Note.countDocuments({
        userId,
        isDeleted: true
    });

    // Count unique tags across active notes
    const result = await Note.aggregate([
        {
            $match: {
                userId: new mongoose.Types.ObjectId(userId),
                isDeleted: false
            }
        },
        { $unwind: "$tags" },
        { $group: { _id: "$tags" } },
        { $count: "totalTags" }
    ]);

    const totalTags = result[0]?.totalTags || 0;

    return res.status(200).json(
        new ApiResponse(200, "Statistics fetched successfully.", {
            totalNotes,
            totalPinned,
            totalTrashed,
            totalTags
        })
    );
});


// 17. Duplicate Note
const duplicateNote = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const originalNote = await Note.findOne({
        _id: id,
        userId: req.user.userId,
        isDeleted: false
    });

    if (!originalNote) {
        throw new ApiError(404, "Note not found.");
    }

    const note = await Note.create({
        userId: req.user.userId,
        title: `${originalNote.title} (copy)`,
        content: originalNote.content,
        color: originalNote.color,
        tags: originalNote.tags,
        isPinned: originalNote.isPinned,
        isDeleted: false,
        deletedAt: null
    });

    return res.status(201).json(
        new ApiResponse(201, "Note duplicated successfully.", note)
    );
});


// 18. Export Note as Text File
const exportNote = asyncHandler(async (req, res) => {
    const { id } = req.params;

    const note = await Note.findOne({
        _id: id,
        userId: req.user.userId,
        isDeleted: false
    });

    if (!note) {
        throw new ApiError(404, "Note not found.");
    }

    const noteContent = `
Title: ${note.title}

Content: ${note.content}

Tags: ${note.tags.join(", ")}

Created At: ${note.createdAt}
`;

    // Sanitize filename
    const filename = note.title
        .replace(/[<>:"/\\|?*]/g, "_")
        .trim() || "note";

    res.setHeader("Content-Type", "text/plain; charset=utf-8");

    res.setHeader(
        "Content-Disposition",
        `attachment; filename="${filename}.txt"`
    );

    return res.status(200).send(noteContent);
});


// Export controllers
module.exports = {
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
};
