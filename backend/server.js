require("dotenv").config();

const { initDb, getDbType, closeDb } = require("./db");
const { getJwtSecret } = require("./middleware/auth");
const createApp = require("./app");

const PORT = Number(process.env.PORT) || 5000;

async function start() {
    getJwtSecret();
    await initDb();

    const app = createApp();
    const server = app.listen(PORT, () => {
        console.log(`NOTIVA API listening on http://localhost:${PORT} (db: ${getDbType()})`);
    });

    async function shutdown() {
        server.close(async () => {
            await closeDb();
            process.exit(0);
        });
    }

    process.on("SIGINT", shutdown);
    process.on("SIGTERM", shutdown);
}

start().catch((err) => {
    console.error("Failed to start server:", err);
    process.exit(1);
});
