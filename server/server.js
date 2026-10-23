const express = require("express"); 
const cors = require("cors"); 
require("dotenv").config(); 

const app = express(); 

// Allow requests from the configured client origin.
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" })); 

// Parse incoming JSON request bodies.
app.use(express.json()); 

// Register the API health check route.
app.get("/api/health", (req, res) => { 
  res.status(200).json({ status: "ok", message: "Notiva API is running" }); 
}); 

// Set the server port from the environment or default to 5000.
const PORT = process.env.PORT || 5000; 

// Start the Express server on the configured port.
app.listen(PORT, () => { 
  console.log(`Notiva API running on port ${PORT}`); 
}); 
