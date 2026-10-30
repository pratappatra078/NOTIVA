const express = require("express")

const router = express.Router();

// Import register controller here
const { registerUser } = require("../controllers/authController.js")


// Register endpoint here
router.post("/register",registerUser);

module.exports = router