const express = require("express");
const cors = require("cors");
const rateLimit = require("express-rate-limit");
require("dotenv").config();

const app = express();

app.use(express.json());
app.use(cors());

const limiter = rateLimit({
  windowMs: 24 * 60 * 60 * 1000,
  max: 100,
  message: { error: "Too many requests." },
});
app.use("/api/v1", limiter);

app.use("/api/auth", require("./routes/auth"));
app.use("/api/v1", require("./routes/v1"));
app.use("/api/admin", require("./routes/admin"));

app.get("/", (req, res) => {
  res.json({
    message: "Listed India API is running!",
    version: "1.0.0",
    status: "active",
  });
});

module.exports = app;
