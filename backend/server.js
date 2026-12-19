// require("dotenv").config();
// const express = require("express");
// const connectDB = require("./config/db");
// const cors = require("cors");
// const verifyUserToken = require("./middleware/authMiddleware");
// const applicationRouter = require("./routes/applicationRoutes");

// const jobRoutes = require("./routes/jobRoutes");
// const userRegistrationRouter = require("./routes/userRoutes");
// const savedJobRouter = require("./routes/savedJobRoutes");

// console.log(
//   "Saved Jobs route list:",
//   savedJobRouter.stack.map((layer) => ({
//     path: layer.route?.path,
//     methods: layer.route?.methods
//   }))
// );

// const app = express();

// app.use(cors({
//   origin: "http://localhost:5173"
// }));

// app.use(express.json());

// app.use("/api/jobs", jobRoutes);
// app.use("/api/users", userRegistrationRouter);
// app.use("/api/applications", applicationRouter);
// console.log("Registering Saved Jobs endpoint");
// app.use("/api/saved-jobs", savedJobRouter);

// app.get("/api/users/profile", verifyUserToken, (req, res) => {
//   res.status(200).json({
//     message: "Authentication successful",
//     userId: req.user.userId
//   });
// });

// app.get("/", (req, res) => {
//   res.send("Job Agent Backend is running");
// });

// const startServer = async () => {
//   try {
//     await connectDB();

//     app.listen(5000, () => {
//       console.log("Server running on port 5000");
//     });
//   } catch (error) {
//     console.error("Failed to start server:", error.message);
//     process.exit(1);
//   }
// };

// startServer();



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
  origin: process.env.CLIENT_URL || "http://localhost:5173"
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
