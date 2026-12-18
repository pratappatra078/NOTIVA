const express = require("express");
const db = require("../db");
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
router.get("/stats", async (req, res) => {
    try {
        const userId = req.user.id;

        const counts = await db.getOne(
            `SELECT
                COUNT(*) AS total,
                SUM(CASE WHEN is_archived = 0 THEN 1 ELSE 0 END) AS active,
                SUM(CASE WHEN is_favourite = 1 AND is_archived = 0 THEN 1 ELSE 0 END) AS favourites,
                SUM(CASE WHEN is_archived = 1 THEN 1 ELSE 0 END) AS archived
             FROM notes
             WHERE user_id = ?`,
            [userId]
        );

        const rows = await db.getAll(
            "SELECT tags FROM notes WHERE user_id = ? AND is_archived = 0",
            [userId]
        );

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
            total: Number(counts?.total || 0),
            active: Number(counts?.active || 0),
            favourites: Number(counts?.favourites || 0),
            archived: Number(counts?.archived || 0),
            tags: [...tagSet].sort(),
        });
    } catch (error) {
        console.error("Stats error:", error);
        res.status(500).json({ message: "Could not load note stats." });
    }
});

// GET /api/notes?search=&view=all|favourites|archived&tag=
router.get("/", async (req, res) => {
    try {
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

        const rows = await db.getAll(sql, params);
        let notes = rows.map(formatNote);

        if (tag) {
            notes = notes.filter((note) => note.tags.includes(tag));
        }

        res.json({ notes });
    } catch (error) {
        console.error("Get notes error:", error);
        res.status(500).json({ message: "Could not load notes." });
    }
});

// POST /api/notes
router.post("/", async (req, res) => {
    try {
        const title = String(req.body?.title || "").trim();
        const content = String(req.body?.content || "");
        const tags = cleanTags(req.body?.tags);

        if (!title) {
            return res.status(400).json({ message: "Note title is required." });
        }
        if (title.length > 200) {
            return res.status(400).json({ message: "Title must be 200 characters or less." });
        }

        const result = await db.runSql(
            `INSERT INTO notes (user_id, title, content, tags)
             VALUES (?, ?, ?, ?)`,
            [req.user.id, title, content, JSON.stringify(tags)]
        );

        const note = await db.getOne("SELECT * FROM notes WHERE id = ?", [result.insertId]);
        return res.status(201).json({ note: formatNote(note) });
    } catch (error) {
        console.error("Create note error:", error);
        return res.status(500).json({ message: "Could not create note." });
    }
});

// PUT /api/notes/:id
router.put("/:id", async (req, res) => {
    try {
        const noteId = Number(req.params.id);
        if (!Number.isInteger(noteId) || noteId <= 0) {
            return res.status(400).json({ message: "Invalid note ID." });
        }

        const existing = await db.getOne(
            "SELECT * FROM notes WHERE id = ? AND user_id = ?",
            [noteId, req.user.id]
        );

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

        await db.runSql(
            `UPDATE notes
             SET title = ?, content = ?, tags = ?, is_favourite = ?, is_archived = ?, updated_at = CURRENT_TIMESTAMP
             WHERE id = ? AND user_id = ?`,
            [title, content, tags, isFavourite, isArchived, noteId, req.user.id]
        );

        const updated = await db.getOne("SELECT * FROM notes WHERE id = ?", [noteId]);
        return res.json({ note: formatNote(updated) });
    } catch (error) {
        console.error("Update note error:", error);
        return res.status(500).json({ message: "Could not update note." });
    }
});

// DELETE /api/notes/:id
router.delete("/:id", async (req, res) => {
    try {
        const noteId = Number(req.params.id);
        if (!Number.isInteger(noteId) || noteId <= 0) {
            return res.status(400).json({ message: "Invalid note ID." });
        }

        const result = await db.runSql(
            "DELETE FROM notes WHERE id = ? AND user_id = ?",
            [noteId, req.user.id]
        );

        if (result.changes === 0) {
            return res.status(404).json({ message: "Note not found." });
        }

        return res.json({ message: "Note deleted." });
    } catch (error) {
        console.error("Delete note error:", error);
        return res.status(500).json({ message: "Could not delete note." });
    }
});

module.exports = router;
