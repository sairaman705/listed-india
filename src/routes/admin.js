const express = require("express");
const { PrismaClient } = require("@prisma/client");
const authMiddleware = require("../middleware/auth");

const router = express.Router();
const prisma = new PrismaClient();

// GET dashboard stats (protected)
router.get("/stats", authMiddleware, async (req, res) => {
  try {
    const [users, villages, states, districts] = await Promise.all([
      prisma.user.count(),
      prisma.village.count(),
      prisma.state.count(),
      prisma.district.count(),
    ]);

    res.json({
      success: true,
      data: { users, villages, states, districts },
    });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch stats." });
  }
});

// GET all users (protected)
router.get("/users", authMiddleware, async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, email: true, planType: true },
    });
    res.json({ success: true, count: users.length, data: users });
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch users." });
  }
});

module.exports = router;
