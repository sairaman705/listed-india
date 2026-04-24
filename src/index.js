const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const app = express();

// Middleware
app.use(express.json());
app.use(cors());

// Rate limiting - max 100 requests per day per IP
const limiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  max: 100,
  message: { error: "Too many requests, please try again tomorrow." },
});
app.use("/api/v1", limiter);

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/v1", require("./routes/v1"));
app.use("/api/admin", require("./routes/admin"));

// Health check
app.get("/", (req, res) => {
  res.json({
    message: "Listed India API is running!",
    version: "1.0.0",
    status: "active",
  });
});

const PORT = process.env.PORT || 3000;
if (process.env.NODE_ENV !== "production") {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}

module.exports = app;
