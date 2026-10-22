const mongoose = require("mongoose");
const { getEnv } = require("./env");

async function connectDB(uri = getEnv().MONGODB_URI) {
    if (!uri) {
        throw new Error("MONGODB_URI is not defined. Add it to backend/.env");
    }

    mongoose.set("strictQuery", true);

    try {
        await mongoose.connect(uri, {
            serverSelectionTimeoutMS: 10000,
        });
        console.log("MongoDB connected successfully.");
        return mongoose.connection;
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        throw error;
    }
}

async function disconnectDB() {
    await mongoose.connection.close();
}

module.exports = connectDB;
module.exports.connectDB = connectDB;
module.exports.disconnectDB = disconnectDB;
