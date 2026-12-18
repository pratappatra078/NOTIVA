const express = require("express");
const { getDb } = require("../db");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

function formatNote(row) {
    let tags = [];
    try {
        tags = JSON.parse(row.tags || "[]");
    } catch {
        tags = [];
    }

    return {
        id: row.id,
        userId: row.user_id,
        title: row.title,
        content: row.content,
        tags,
        isFavourite: Boolean(row.is_favourite),
        isArchived: Boolean(row.is_archived),
        createdAt: row.created_at,
        updatedAt: row.updated_at,
    };
}

function cleanTags(input) {
    const raw = Array.isArray(input)
        ? input
        : typeof input === "string"
          ? input.split(",")
          : [];

    const unique = new Set();
    for (const item of raw) {
        const tag = String(item).trim().toLowerCase().replace(/^#/, "");
        if (tag) unique.add(tag.slice(0, 30));
        if (unique.size >= 10) break;
    }
    return [...unique];
}

// GET /api/notes/stats — counts & distinct tags for sidebar
router.get("/stats", (req, res) => {
    const db = getDb();
    const userId = req.user.id;

    const counts = db
        .prepare(
            `SELECT
                COUNT(*) AS total,
                SUM(CASE WHEN is_archived = 0 THEN 1 ELSE 0 END) AS active,
                SUM(CASE WHEN is_favourite = 1 AND is_archived = 0 THEN 1 ELSE 0 END) AS favourites,
                SUM(CASE WHEN is_archived = 1 THEN 1 ELSE 0 END) AS archived
             FROM notes
             WHERE user_id = ?`
        )
        .get(userId);

    const rows = db
        .prepare("SELECT tags FROM notes WHERE user_id = ? AND is_archived = 0")
        .all(userId);

    const tagSet = new Set();
    for (const row of rows) {
        try {
            for (const tag of JSON.parse(row.tags || "[]")) {
                tagSet.add(tag);
            }
        } catch {
            /* ignore malformed tags */
        }
    }

    res.json({
        total: Number(counts.total || 0),
        active: Number(counts.active || 0),
        favourites: Number(counts.favourites || 0),
        archived: Number(counts.archived || 0),
        tags: [...tagSet].sort(),
    });
});

// GET /api/notes?search=&view=all|favourites|archived&tag=
router.get("/", (req, res) => {
    const db = getDb();
    const userId = req.user.id;
    const view = String(req.query.view || "all").toLowerCase();
    const search = String(req.query.search || "").trim();
    const tag = String(req.query.tag || "").trim().toLowerCase();

    const conditions = ["user_id = ?"];
    const params = [userId];

    if (view === "archived") {
        conditions.push("is_archived = 1");
    } else if (view === "favourites") {
        conditions.push("is_favourite = 1 AND is_archived = 0");
    } else {
        conditions.push("is_archived = 0");
    }

    if (search) {
        const pattern = `%${search}%`;
        conditions.push("(title LIKE ? OR content LIKE ? OR tags LIKE ?)");
        params.push(pattern, pattern, pattern);
    }

    const sql = `
        SELECT * FROM notes
        WHERE ${conditions.join(" AND ")}
        ORDER BY is_favourite DESC, updated_at DESC, id DESC
    `;

    let notes = db.prepare(sql).all(...params).map(formatNote);

    if (tag) {
        notes = notes.filter((note) => note.tags.includes(tag));
    }

    res.json({ notes });
});

// POST /api/notes
router.post("/", (req, res) => {
    const db = getDb();
    const title = String(req.body?.title || "").trim();
    const content = String(req.body?.content || "");
    const tags = cleanTags(req.body?.tags);

    if (!title) {
        return res.status(400).json({ message: "Note title is required." });
    }
    if (title.length > 200) {
        return res.status(400).json({ message: "Title must be 200 characters or less." });
    }

    const result = db
        .prepare(
            `INSERT INTO notes (user_id, title, content, tags)
             VALUES (?, ?, ?, ?)`
        )
        .run(req.user.id, title, content, JSON.stringify(tags));

    const note = db.prepare("SELECT * FROM notes WHERE id = ?").get(result.lastInsertRowid);
    return res.status(201).json({ note: formatNote(note) });
});

// PUT /api/notes/:id
router.put("/:id", (req, res) => {
    const db = getDb();
    const noteId = Number(req.params.id);
    if (!Number.isInteger(noteId) || noteId <= 0) {
        return res.status(400).json({ message: "Invalid note ID." });
    }

    const existing = db
        .prepare("SELECT * FROM notes WHERE id = ? AND user_id = ?")
        .get(noteId, req.user.id);

    if (!existing) {
        return res.status(404).json({ message: "Note not found." });
    }

    const title =
        req.body?.title !== undefined ? String(req.body.title).trim() : existing.title;
    if (!title) {
        return res.status(400).json({ message: "Note title cannot be empty." });
    }

    const content =
        req.body?.content !== undefined ? String(req.body.content) : existing.content;
    const tags =
        req.body?.tags !== undefined
            ? JSON.stringify(cleanTags(req.body.tags))
            : existing.tags;
    const isFavourite =
        req.body?.isFavourite !== undefined
            ? req.body.isFavourite
                ? 1
                : 0
            : existing.is_favourite;
    const isArchived =
        req.body?.isArchived !== undefined
            ? req.body.isArchived
                ? 1
                : 0
            : existing.is_archived;

    db.prepare(
        `UPDATE notes
         SET title = ?, content = ?, tags = ?, is_favourite = ?, is_archived = ?, updated_at = datetime('now')
         WHERE id = ? AND user_id = ?`
    ).run(title, content, tags, isFavourite, isArchived, noteId, req.user.id);

    const updated = db.prepare("SELECT * FROM notes WHERE id = ?").get(noteId);
    return res.json({ note: formatNote(updated) });
});

// DELETE /api/notes/:id
router.delete("/:id", (req, res) => {
    const db = getDb();
    const noteId = Number(req.params.id);
    if (!Number.isInteger(noteId) || noteId <= 0) {
        return res.status(400).json({ message: "Invalid note ID." });
    }

    const result = db
        .prepare("DELETE FROM notes WHERE id = ? AND user_id = ?")
        .run(noteId, req.user.id);

    if (result.changes === 0) {
        return res.status(404).json({ message: "Note not found." });
    }

    return res.json({ message: "Note deleted." });
});

module.exports = router;
