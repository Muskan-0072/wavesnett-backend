require("dotenv").config();
const express = require("express");
const cors = require("cors");
const sequelize = require("./config/database");

const app = express();

// ---------------- Middleware ----------------
app.use(express.json());
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

// ---------------- Health Check ----------------
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", message: "API is healthy" });
});

// ---------------- Routes ----------------
app.use("/api/branches", require("./routes/branch.route"));
app.use("/api/isps", require("./routes/isp.route"));
app.use("/api/users", require("./routes/user.routes"));
app.use("/api/subscribers", require("./routes/subscriber.route"));
app.use("/api/settings", require("./routes/settings.route"));
app.use("/api/server-info", require("./routes/serverInfo.route"));

// ---------------- Start Server ----------------
const startServer = async () => {
  try {
    await sequelize.authenticate();
    console.log("✅ Database connected");

    // Don't use alter here to avoid schema conflicts
    await sequelize.sync();
    console.log("✅ Models synced");

    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ DB connection or server error:", err.message);
    process.exit(1);
  }
};

startServer();
