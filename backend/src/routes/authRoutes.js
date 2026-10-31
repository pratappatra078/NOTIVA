const express = require("express")

const router = express.Router();

// Import register controller here
const { registerUser,loginUser } = require("../controllers/authController.js")


// Register endpoint here
router.post("/register",registerUser);
router.post("/login",loginUser);

module.exports = router