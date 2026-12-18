const fs = require("node:fs");
const path = require("node:path");

let sqliteDb = null;
let mysqlPool = null;
let activeDriver = "sqlite";

function isMysqlConfigured() {
    return Boolean(process.env.MYSQL_HOST || process.env.MYSQL_URL);
}

/**
 * Initializes MySQL (when MYSQL_HOST / MYSQL_URL is set) or SQLite (local/tests).
 */
async function initDb(dbPath) {
    if (!dbPath && isMysqlConfigured()) {
        const mysql = require("mysql2/promise");
        const sslOption =
            process.env.MYSQL_SSL === "true"
                ? { ssl: { minVersion: "TLSv1.2", rejectUnauthorized: true } }
                : {};

        if (process.env.MYSQL_URL) {
            mysqlPool = mysql.createPool(process.env.MYSQL_URL);
        } else {
            const dbName = String(process.env.MYSQL_DATABASE || "notiva").replace(
                /[^a-zA-Z0-9_$-]/g,
                ""
            );
            const baseConfig = {
                host: process.env.MYSQL_HOST,
                port: Number(process.env.MYSQL_PORT) || 3306,
                user: process.env.MYSQL_USER,
                password: process.env.MYSQL_PASSWORD,
                connectTimeout: 10000,
                ...sslOption,
            };

            // Ensure the target database exists (helpful on fresh TiDB Cloud / MySQL clusters).
            const bootstrapConn = await mysql.createConnection(baseConfig);
            await bootstrapConn.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
            await bootstrapConn.end();

            mysqlPool = mysql.createPool({
                ...baseConfig,
                database: dbName,
                waitForConnections: true,
                connectionLimit: 10,
                dateStrings: true,
            });
        }

        const schemaSql = fs.readFileSync(path.join(__dirname, "schema.mysql.sql"), "utf8");
        const statements = schemaSql
            .split(";")
            .map((s) => s.trim())
            .filter(Boolean);

        for (const stmt of statements) {
            await mysqlPool.query(stmt);
        }

        activeDriver = "mysql";
        return;
    }

    const { DatabaseSync } = require("node:sqlite");

    const targetPath = dbPath || process.env.DB_PATH || path.join(__dirname, "data", "notiva.db");
    if (targetPath !== ":memory:") {
        fs.mkdirSync(path.dirname(targetPath), { recursive: true });
    }

    sqliteDb = new DatabaseSync(targetPath);
    sqliteDb.exec("PRAGMA foreign_keys = ON;");

    const schema = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
    sqliteDb.exec(schema);

    const columns = sqliteDb.prepare("PRAGMA table_info(users)").all();
    if (!columns.some((col) => col.name === "firebase_uid")) {
        sqliteDb.exec("ALTER TABLE users ADD COLUMN firebase_uid TEXT;");
        sqliteDb.exec(
            "CREATE UNIQUE INDEX IF NOT EXISTS idx_users_firebase_uid ON users (firebase_uid);"
        );
    }

    activeDriver = "sqlite";
}

function getDbType() {
    return activeDriver;
}

async function getOne(sql, params = []) {
    if (activeDriver === "mysql") {
        const [rows] = await mysqlPool.execute(sql, params);
        return rows[0] || null;
    }
    return sqliteDb.prepare(sql).get(...params) || null;
}

async function getAll(sql, params = []) {
    if (activeDriver === "mysql") {
        const [rows] = await mysqlPool.execute(sql, params);
        return rows;
    }
    return sqliteDb.prepare(sql).all(...params);
}

async function runSql(sql, params = []) {
    if (activeDriver === "mysql") {
        const [result] = await mysqlPool.execute(sql, params);
        return {
            insertId: result.insertId,
            changes: result.affectedRows,
        };
    }
    const result = sqliteDb.prepare(sql).run(...params);
    return {
        insertId: result.lastInsertRowid,
        changes: result.changes,
    };
}

async function closeDb() {
    if (mysqlPool) {
        await mysqlPool.end();
        mysqlPool = null;
    }
    if (sqliteDb) {
        sqliteDb.close();
        sqliteDb = null;
    }
}

module.exports = { initDb, getDbType, getOne, getAll, runSql, closeDb };
