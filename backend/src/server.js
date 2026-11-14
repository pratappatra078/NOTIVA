require("dotenv").config();

const app = require("./app.js");
const connectDB = require("./config/db.js");

const startServer = async () => {
    try {
        await connectDB();

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });

    } catch (error) {
        console.error("Server setup failed:", error.message);
        process.exit(1);
    }
};

startServer();