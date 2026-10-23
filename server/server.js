const express = require("express"); // Import the Express framework.
const cors = require("cors"); // Import CORS middleware for cross-origin requests.
require("dotenv").config(); // Load environment variables from the .env file.
const connectDB = require("./config/db"); // Import the MongoDB connection helper.
const authRoutes = require("./routes/authRoutes");

const app = express(); // Create the Express application instance.

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" })); // Allow requests from the configured client origin.
app.use(express.json()); // Parse incoming JSON request bodies.
app.use("/api/auth", authRoutes);

app.get("/api/health", (req, res) => { // Register the API health check route.
  res.status(200).json({ status: "ok", message: "Notiva API is running" }); // Return a successful health response.
}); // Close the health check route handler.

const PORT = process.env.PORT || 5000; // Set the server port from the environment or default to 5000.

const startServer = async () => { // Define an async startup function.
  await connectDB(); // Connect to MongoDB before accepting requests.
  app.listen(PORT, () => { // Start the Express server on the configured port.
    console.log(`Notiva API running on port ${PORT}`); // Log the port the server is listening on.
  }); // Close the server startup callback.
}; // Close the startServer function.

startServer(); // Run the startup function.
