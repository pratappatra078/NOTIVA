const nodemailer = require("nodemailer");
const User = require("../models/User");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const generateVerifyCode = () => String(Math.floor(100000 + Math.random() * 900000));

const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !name.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({ message: "Name, email, and password are required." });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      return res.status(400).json({ message: "Please provide a valid email address." });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters long." });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({ message: "An account with this email already exists." });
    }

    const verifyCode = generateVerifyCode();
    const verifyCodeExpires = new Date(Date.now() + 10 * 60 * 1000);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      verifyCode,
      verifyCodeExpires,
    });

    try {
      await transporter.sendMail({
        from: `Notiva <${process.env.EMAIL_USER}>`,
        to: user.email,
        subject: "Verify your Notiva account",
        text: `Your Notiva verification code is ${verifyCode}. It expires in 10 minutes.`,
        html: `<p>Your Notiva verification code is <strong>${verifyCode}</strong>.</p><p>This code expires in 10 minutes.</p>`,
      });
    } catch (error) {
      await User.findByIdAndDelete(user._id);
      console.error("Failed to send verification email:", error.message);
      return res.status(500).json({ message: "Could not send the verification email. Please try again." });
    }

    return res.status(201).json({ message: "Account created. Check your email for the verification code." });
  } catch (error) {
    console.error("Signup error:", error.message);
    return res.status(500).json({ message: "Server error during signup." });
  }
};

const verifyEmail = async (req, res) => {
  try {
    const { email, code } = req.body;

    if (typeof email !== "string" || !email.trim() || !code) {
      return res.status(400).json({ message: "Email and verification code are required." });
    }

    const user = await User.findOne({ email: email.trim().toLowerCase() });

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (user.isVerified) {
      return res.status(400).json({ message: "Email is already verified." });
    }

    if (!user.verifyCode || user.verifyCode !== String(code)) {
      return res.status(400).json({ message: "Invalid verification code." });
    }

    if (!user.verifyCodeExpires || user.verifyCodeExpires.getTime() < Date.now()) {
      return res.status(400).json({ message: "Verification code has expired." });
    }

    user.isVerified = true;
    user.verifyCode = null;
    user.verifyCodeExpires = null;
    await user.save();

    return res.status(200).json({ message: "Email verified successfully." });
  } catch (error) {
    console.error("Email verification error:", error.message);
    return res.status(500).json({ message: "Server error during email verification." });
  }
};

module.exports = { signup, verifyEmail };
