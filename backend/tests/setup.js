const mongoose = require("mongoose");

/**
 * Spins up an isolated in-memory MongoDB instance for the test run.
 * Falls back to the local MongoDB server when the binary cannot be downloaded.
 */
async function startTestDatabase() {
    process.env.NODE_ENV = "test";
    process.env.JWT_SECRET =
        process.env.JWT_SECRET || "test-secret-value-that-is-long-enough-for-hs256-signing";

    let MongoMemoryServer;

    try {
        ({ MongoMemoryServer } = require("mongodb-memory-server"));
    } catch {
        MongoMemoryServer = null;
    }

    if (MongoMemoryServer) {
        try {
            const memoryServer = await MongoMemoryServer.create();
            const uri = memoryServer.getUri("notiva-test");

            await mongoose.connect(uri);

            return {
                uri,
                stop: async () => {
                    await mongoose.connection.dropDatabase();
                    await mongoose.connection.close();
                    await memoryServer.stop();
                },
            };
        } catch (error) {
            console.warn(
                `[tests] mongodb-memory-server unavailable (${error.message}); falling back to the local MongoDB.`
            );
        }
    }

    const uri =
        process.env.TEST_MONGODB_URI || "mongodb://127.0.0.1:27017/notiva-test";

    await mongoose.connect(uri);

    return {
        uri,
        stop: async () => {
            await mongoose.connection.dropDatabase();
            await mongoose.connection.close();
        },
    };
}

function clearDatabase() {
    const { collections } = mongoose.connection;

    return Promise.all(
        Object.values(collections).map((collection) => collection.deleteMany({}))
    );
}

module.exports = { startTestDatabase, clearDatabase };
