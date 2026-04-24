const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { PrismaClient } = require("@prisma/client");
const crypto = require("crypto");

const router = express.Router();
const prisma = new PrismaClient();

// REGISTER
router.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      return res.status(400).json({ error: "Email already registered." });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: { email, password: hashedPassword },
    });

    // Generate API key for the user
    const apiKey = crypto.randomBytes(32).toString("hex");
    const apiSecret = crypto.randomBytes(32).toString("hex");
    const secretHash = await bcrypt.hash(apiSecret, 10);

    await prisma.apiKey.create({
      data: {
        key: apiKey,
        secretHash,
        userId: user.id,
      },
    });

    res.status(201).json({
      message: "Registration successful!",
      userId: user.id,
      email: user.email,
      apiKey,
      apiSecret, // Show only once!
    });
  } catch (err) {
    res
      .status(500)
      .json({ error: "Registration failed.", details: err.message });
  }
});

// LOGIN
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    // Check password
    const validPassword = await bcrypt.compare(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: "Invalid email or password." });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "7d" },
    );

    res.json({
      message: "Login successful!",
      token,
      user: { id: user.id, email: user.email, planType: user.planType },
    });
  } catch (err) {
    res.status(500).json({ error: "Login failed.", details: err.message });
  }
});

module.exports = router;
