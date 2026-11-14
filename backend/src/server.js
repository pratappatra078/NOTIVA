require("dotenv").config();

const app = require("./app.js");
const connectDB = require("./config/db.js");

const logger = require("./utils/logger.js");

logger.info("NOTIVA server starting");
logger.warn("This is a warning");
logger.error("This is an error");

const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            logger.info(`Server is running on port ${PORT}`);
        });

    } catch (error) {
        logger.error("Server setup failed:", error.message);
        process.exit(1);
    }
};

startServer();