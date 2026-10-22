const { validateEnv } = require("./config/env");
const connectDB = require("./config/db");
const createApp = require("./app");

async function startServer() {
    const env = validateEnv();

    console.log("Starting NOTIVA backend...");

    await connectDB(env.MONGODB_URI);

    const app = createApp();

    const server = app.listen(env.PORT, () => {
        console.log(`NOTIVA server running on port ${env.PORT} (${env.NODE_ENV})`);
    });

    const shutdown = (signal) => {
        console.log(`\n${signal} received. Shutting down gracefully...`);
        server.close(() => process.exit(0));
        setTimeout(() => process.exit(1), 10000).unref();
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));

    return server;
}

startServer().catch((error) => {
    console.error("Backend startup failed:", error.message);
    process.exit(1);
});
