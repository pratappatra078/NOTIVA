const express = require("express")
const router = express.Router()
const jwt  = require("jsonwebtoken")

const { register,login } = require("../controllers/auth.controller")

// all rooutes
router.post("/register",register);
router.post("/login",login);

module.exports = router