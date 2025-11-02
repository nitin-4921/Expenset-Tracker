const Budget = require("../models/Budget");

// Get current month budget
exports.getBudget = async (req, res) => {
  try {
    const userId = req.user;
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    const budget = await Budget.findOne({
      user: userId,
      month,
      year
    });

    res.json({ budget: budget || null });
  } catch (error) {
    console.error("Get budget error:", error);
    res.status(500).json({ message: "Server error getting budget" });
  }
};

// Set or update budget
exports.setBudget = async (req, res) => {
  try {
    const userId = req.user;
    const { amount } = req.body;
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();

    if (!amount || amount <= 0) {
      return res.status(400).json({ message: "Invalid budget amount" });
    }

    const budget = await Budget.findOneAndUpdate(
      { user: userId, month, year },
      { amount, user: userId, month, year },
      { upsert: true, new: true }
    );

    res.json({ message: "Budget set successfully", budget });
  } catch (error) {
    console.error("Set budget error:", error);
    if (error.code === 11000) {
      res.status(400).json({ message: "Budget already exists for this month" });
    } else {
      res.status(500).json({ message: "Server error setting budget" });
    }
  }
};

