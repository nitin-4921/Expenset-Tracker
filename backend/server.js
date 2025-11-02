const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const expenseRoutes = require("./routes/expenseRoutes");
const insightsRoutes = require("./routes/insightsRoutes");
const budgetRoutes = require("./routes/budgetRoutes");
const downloadRoutes = require("./routes/downloadRoutes");

// ✅ Load environment variables FIRST
dotenv.config();

// Validate environment variables
if (!process.env.MONGO_URI) {
  console.error("❌ Error: MONGO_URI is not defined in .env file!");
  console.error("Please create a .env file in the backend directory with MONGO_URI");
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.error("❌ Error: JWT_SECRET is not defined in .env file!");
  console.error("Please add JWT_SECRET to your .env file");
  process.exit(1);
}

if (process.env.JWT_SECRET.length < 32) {
  console.warn("⚠️  Warning: JWT_SECRET should be at least 32 characters long for security");
}


// ✅ Initialize express app
const app = express();

// ✅ Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true
}));
app.use(express.json());

// ✅ Connect to MongoDB
connectDB();

// ✅ Routes
app.use("/api/auth", authRoutes);
app.use("/api/expenses", expenseRoutes);
app.use("/api/insights", insightsRoutes);
app.use("/api/budget", budgetRoutes);
app.use("/api/download", downloadRoutes);

// ✅ Default route
app.get("/", (req, res) => {
  res.send("Expense Tracker API is Running 🚀");
});

// ✅ Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`✅ Server running on port ${PORT}`));
