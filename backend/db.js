const fs = require("node:fs");
const path = require("node:path");
const { DatabaseSync } = require("node:sqlite");

let db = null;

/**
 * Opens the SQLite database (or ":memory:" for tests) and ensures all SQL tables exist.
 */
function initDb(dbPath = process.env.DB_PATH || path.join(__dirname, "data", "notiva.db")) {
    if (dbPath !== ":memory:") {
        fs.mkdirSync(path.dirname(dbPath), { recursive: true });
    }

    db = new DatabaseSync(dbPath);
    db.exec("PRAGMA foreign_keys = ON;");

    const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
    db.exec(schema);

    // Ensure firebase_uid exists on databases created before Firebase support
    const columns = db.prepare("PRAGMA table_info(users)").all();
    if (!columns.some((col) => col.name === "firebase_uid")) {
        db.exec("ALTER TABLE users ADD COLUMN firebase_uid TEXT;");
        db.exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_users_firebase_uid ON users (firebase_uid);");
    }

    return db;
}

function getDb() {
    if (!db) {
        return initDb();
    }
    return db;
}

function closeDb() {
    if (db) {
        db.close();
        db = null;
    }
}

module.exports = { initDb, getDb, closeDb };
