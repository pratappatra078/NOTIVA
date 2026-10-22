const Note = require("../models/Note.model");
const {
    normalizeTags,
    escapeRegex,
    parseBoolean,
    parsePositiveInt,
} = require("../utils/validators");

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

const SORT_OPTIONS = {
    updated: { updatedAt: -1 },
    created: { createdAt: -1 },
    title: { title: 1 },
};

function buildFilter(query = {}, userId) {
    const filter = { userId };

    const search = typeof query.search === "string" ? query.search.trim() : "";

    if (search) {
        const pattern = new RegExp(escapeRegex(search), "i");
        filter.$or = [{ title: pattern }, { content: pattern }, { tags: pattern }];
    }

    const tag = typeof query.tag === "string" ? query.tag.trim().toLowerCase() : "";

    if (tag) {
        filter.tags = tag;
    }

    const favourite = parseBoolean(query.favourite ?? query.isFavourite);
    if (favourite !== undefined) {
        filter.isFavourite = favourite;
    }

    const archived = parseBoolean(query.archived ?? query.isArchived);
    if (archived !== undefined) {
        filter.isArchived = archived;
    }

    return filter;
}

function buildSort(query = {}) {
    const key = typeof query.sort === "string" ? query.sort.trim().toLowerCase() : "updated";

    return SORT_OPTIONS[key] || SORT_OPTIONS.updated;
}

/**
 * POST /api/notes
 */
exports.createNote = async (req, res) => {
    try {
        const { title, content, tags } = req.body || {};

        if (typeof title !== "string" || !title.trim()) {
            return res.status(400).json({
                message: "Note title is required.",
                code: "VALIDATION_ERROR",
                errors: { title: "Title is required." },
            });
        }

        if (title.trim().length > 200) {
            return res.status(400).json({
                message: "Note title is too long.",
                code: "VALIDATION_ERROR",
                errors: { title: "Title must be at most 200 characters." },
            });
        }

        if (content !== undefined && typeof content !== "string") {
            return res.status(400).json({
                message: "Note content must be text.",
                code: "VALIDATION_ERROR",
                errors: { content: "Content must be a string." },
            });
        }

        const note = await Note.create({
            userId: req.user.userId,
            title: title.trim(),
            content: content ?? "",
            tags: normalizeTags(tags),
        });

        return res.status(201).json({
            message: "Note created successfully",
            note,
        });
    } catch (error) {
        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: "Note validation failed.",
                code: "VALIDATION_ERROR",
                errors: Object.fromEntries(
                    Object.entries(error.errors).map(([field, detail]) => [field, detail.message])
                ),
            });
        }

        console.error("Create note error:", error.message);

        return res.status(500).json({
            message: "Failed to create note",
            code: "SERVER_ERROR",
        });
    }
};

/**
 * GET /api/notes
 * Supports ?search= &tag= &favourite= &archived= &page= &limit= &sort=
 */
exports.getNotes = async (req, res) => {
    try {
        const filter = buildFilter(req.query, req.user.userId);
        const sort = buildSort(req.query);

        const page = parsePositiveInt(req.query.page, 1, 100000);
        const limit = parsePositiveInt(req.query.limit, DEFAULT_LIMIT, MAX_LIMIT);
        const skip = (page - 1) * limit;

        const [notes, total] = await Promise.all([
            Note.find(filter).sort(sort).skip(skip).limit(limit),
            Note.countDocuments(filter),
        ]);

        return res.status(200).json({
            count: notes.length,
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit) || 1,
            notes,
        });
    } catch (error) {
        console.error("Get notes error:", error.message);

        return res.status(500).json({
            message: "Failed to fetch notes.",
            code: "SERVER_ERROR",
        });
    }
};

/**
 * GET /api/notes/:id
 */
exports.getNoteById = async (req, res) => {
    try {
        const note = await Note.findOne({
            _id: req.params.id,
            userId: req.user.userId,
        });

        if (!note) {
            return res.status(404).json({
                message: "Note not found",
                code: "NOTE_NOT_FOUND",
            });
        }

        return res.status(200).json({
            message: "Note fetched successfully",
            note,
        });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid note ID",
                code: "INVALID_ID",
            });
        }

        console.error("Get note error:", error.message);

        return res.status(500).json({
            message: "Failed to fetch the note.",
            code: "SERVER_ERROR",
        });
    }
};

/**
 * PATCH /api/notes/:id
 */
exports.updateNote = async (req, res) => {
    try {
        const { title, content, tags, isFavourite, isArchived } = req.body || {};
        const updates = {};

        if (title !== undefined) {
            if (typeof title !== "string" || !title.trim()) {
                return res.status(400).json({
                    message: "Title cannot be empty.",
                    code: "VALIDATION_ERROR",
                    errors: { title: "Title is required." },
                });
            }

            if (title.trim().length > 200) {
                return res.status(400).json({
                    message: "Title is too long.",
                    code: "VALIDATION_ERROR",
                    errors: { title: "Title must be at most 200 characters." },
                });
            }

            updates.title = title.trim();
        }

        if (content !== undefined) {
            if (typeof content !== "string") {
                return res.status(400).json({
                    message: "Content must be text.",
                    code: "VALIDATION_ERROR",
                    errors: { content: "Content must be a string." },
                });
            }

            updates.content = content;
        }

        if (tags !== undefined) {
            if (!Array.isArray(tags) && typeof tags !== "string") {
                return res.status(400).json({
                    message: "Tags must be a list.",
                    code: "VALIDATION_ERROR",
                    errors: { tags: "Tags must be an array of strings." },
                });
            }

            updates.tags = normalizeTags(tags);
        }

        if (isFavourite !== undefined) {
            if (typeof isFavourite !== "boolean") {
                return res.status(400).json({
                    message: "isFavourite must be a boolean.",
                    code: "VALIDATION_ERROR",
                    errors: { isFavourite: "Expected a boolean value." },
                });
            }

            updates.isFavourite = isFavourite;
        }

        if (isArchived !== undefined) {
            if (typeof isArchived !== "boolean") {
                return res.status(400).json({
                    message: "isArchived must be a boolean.",
                    code: "VALIDATION_ERROR",
                    errors: { isArchived: "Expected a boolean value." },
                });
            }

            updates.isArchived = isArchived;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                message: "No valid fields to update.",
                code: "NO_UPDATES",
            });
        }

        const note = await Note.findOneAndUpdate(
            {
                _id: req.params.id,
                userId: req.user.userId,
            },
            { $set: updates },
            { returnDocument: "after", runValidators: true }
        );

        if (!note) {
            return res.status(404).json({
                message: "Note not found",
                code: "NOTE_NOT_FOUND",
            });
        }

        return res.status(200).json({
            message: "Note updated successfully",
            note,
        });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid note ID",
                code: "INVALID_ID",
            });
        }

        if (error.name === "ValidationError") {
            return res.status(400).json({
                message: "Note validation failed.",
                code: "VALIDATION_ERROR",
                errors: Object.fromEntries(
                    Object.entries(error.errors).map(([field, detail]) => [field, detail.message])
                ),
            });
        }

        console.error("Update note error:", error.message);

        return res.status(500).json({
            message: "Failed to update note",
            code: "SERVER_ERROR",
        });
    }
};

/**
 * DELETE /api/notes/:id
 */
exports.deleteNote = async (req, res) => {
    try {
        const note = await Note.findOneAndDelete({
            _id: req.params.id,
            userId: req.user.userId,
        });

        if (!note) {
            return res.status(404).json({
                message: "Note not found",
                code: "NOTE_NOT_FOUND",
            });
        }

        return res.status(200).json({
            message: "Note deleted successfully.",
        });
    } catch (error) {
        if (error.name === "CastError") {
            return res.status(400).json({
                message: "Invalid note ID",
                code: "INVALID_ID",
            });
        }

        console.error("Delete note error:", error.message);

        return res.status(500).json({
            message: "Failed to delete note",
            code: "SERVER_ERROR",
        });
    }
};

/**
 * GET /api/notes/stats — counts used by the dashboard summary cards.
 */
exports.getNoteStats = async (req, res) => {
    try {
        const userId = req.user.userId;

        const [total, favourites, archived, tagRows] = await Promise.all([
            Note.countDocuments({ userId }),
            Note.countDocuments({ userId, isFavourite: true }),
            Note.countDocuments({ userId, isArchived: true }),
            Note.distinct("tags", { userId }),
        ]);

        return res.status(200).json({
            total,
            favourites,
            archived,
            active: total - archived,
            tags: tagRows.sort(),
        });
    } catch (error) {
        console.error("Get note stats error:", error.message);

        return res.status(500).json({
            message: "Failed to fetch note statistics.",
            code: "SERVER_ERROR",
        });
    }
};

module.exports = {
    createNote: exports.createNote,
    getNotes: exports.getNotes,
    getNoteById: exports.getNoteById,
    updateNote: exports.updateNote,
    deleteNote: exports.deleteNote,
    getNoteStats: exports.getNoteStats,
};
