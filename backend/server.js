require("dotenv").config();

const { initDb, closeDb } = require("./db");
const { getJwtSecret } = require("./middleware/auth");
const createApp = require("./app");

const PORT = Number(process.env.PORT) || 5000;

getJwtSecret();
initDb();

const app = createApp();
const server = app.listen(PORT, () => {
    console.log(`NOTIVA API listening on http://localhost:${PORT}`);
});

function shutdown() {
    server.close(() => {
        closeDb();
        process.exit(0);
    });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
