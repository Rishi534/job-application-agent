
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const jobRoutes = require("./routes/jobRoutes");
const userRegistrationRouter = require("./routes/userRoutes");
const applicationRouter = require("./routes/applicationRoutes");
const savedJobRouter = require("./routes/savedJobRoutes");

const app = express();

const PORT = process.env.PORT || 5000;

// Middleware
  app.use(cors({
    origin: [
      "http://localhost:5173",
      "http://localhost:4173",
      process.env.CLIENT_URL
    ].filter(Boolean)
  }));

app.use(express.json());

// API Routes
app.use("/api/jobs", jobRoutes);
app.use("/api/users", userRegistrationRouter);
app.use("/api/applications", applicationRouter);
app.use("/api/saved-jobs", savedJobRouter);

// Health Check
app.get("/", (req, res) => {
  res.send("Job Agent Backend is running");
});

// Handle undefined routes
app.use((req, res) => {
  res.status(404).json({
    message: "API endpoint not found"
  });
});

// Start Server
const startServer = async () => {
  try {
    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start server:", error.message);
    process.exit(1);
  }
};

startServer();
