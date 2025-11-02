const Expense = require("../models/Expense");
const Budget = require("../models/Budget");
const mongoose = require("mongoose");

// Get smart insights
exports.getInsights = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user);
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();
    
    // Get current month expenses
    const currentMonthExpenses = await Expense.aggregate([
      {
        $match: {
          user: userId,
          date: {
            $gte: new Date(currentYear, currentMonth - 1, 1),
            $lt: new Date(currentYear, currentMonth, 1)
          }
        }
      },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" },
          count: { $sum: 1 }
        }
      }
    ]);

    // Get last month expenses for comparison
    const lastMonth = currentMonth === 1 ? 12 : currentMonth - 1;
    const lastMonthYear = currentMonth === 1 ? currentYear - 1 : currentYear;
    
    const lastMonthExpenses = await Expense.aggregate([
      {
        $match: {
          user: userId,
          date: {
            $gte: new Date(lastMonthYear, lastMonth - 1, 1),
            $lt: new Date(lastMonthYear, lastMonth, 1)
          }
        }
      },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" }
        }
      }
    ]);

    // Calculate total spending for current month
    const currentMonthTotal = await Expense.aggregate([
      {
        $match: {
          user: userId,
          date: {
            $gte: new Date(currentYear, currentMonth - 1, 1),
            $lt: new Date(currentYear, currentMonth, 1)
          }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" }
        }
      }
    ]);

    // Calculate total spending for last month
    const lastMonthTotal = await Expense.aggregate([
      {
        $match: {
          user: userId,
          date: {
            $gte: new Date(lastMonthYear, lastMonth - 1, 1),
            $lt: new Date(lastMonthYear, lastMonth, 1)
          }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$amount" }
        }
      }
    ]);

    const currentTotal = currentMonthTotal[0]?.total || 0;
    const previousTotal = lastMonthTotal[0]?.total || 0;

    // Generate insights
    const insights = [];

    // Overall spending comparison
    if (previousTotal > 0) {
      const change = ((currentTotal - previousTotal) / previousTotal) * 100;
      if (change > 10) {
        insights.push({
          type: "warning",
          message: `Your spending increased by ${change.toFixed(1)}% compared to last month.`,
          icon: "⚠️"
        });
      } else if (change < -10) {
        insights.push({
          type: "success",
          message: `Great! Your spending decreased by ${Math.abs(change).toFixed(1)}% compared to last month.`,
          icon: "✅"
        });
      }
    }

    // Category-wise insights
    for (const current of currentMonthExpenses) {
      const lastMonthCat = lastMonthExpenses.find(cat => cat._id === current._id);
      if (lastMonthCat) {
        const change = ((current.total - lastMonthCat.total) / lastMonthCat.total) * 100;
        if (change > 20) {
          insights.push({
            type: "warning",
            message: `Your spending on ${current._id} increased by ${change.toFixed(1)}% this month.`,
            icon: "📊"
          });
        }
      }
    }

    // Budget insights
    const budget = await Budget.findOne({
      user: userId,
      month: currentMonth,
      year: currentYear
    });

    if (budget && currentTotal > 0) {
      const percentage = (currentTotal / budget.amount) * 100;
      if (percentage >= 90) {
        insights.push({
          type: "danger",
          message: `You've used ${percentage.toFixed(1)}% of your monthly budget (₹${budget.amount.toLocaleString()}).`,
          icon: "🚨"
        });
      } else if (percentage >= 75) {
        insights.push({
          type: "warning",
          message: `You're approaching your budget limit. ${percentage.toFixed(1)}% used of ₹${budget.amount.toLocaleString()}.`,
          icon: "⚠️"
        });
      }
    }

    res.json({
      insights,
      currentMonthTotal,
      previousMonthTotal: previousTotal,
      budget: budget || null,
      categoryBreakdown: currentMonthExpenses
    });
  } catch (error) {
    console.error("Insights error:", error);
    res.status(500).json({ message: "Server error generating insights" });
  }
};

// Get saving tips
exports.getSavingTips = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user);
    const now = new Date();
    const currentMonth = now.getMonth() + 1;
    const currentYear = now.getFullYear();

    // Get top spending categories
    const topCategories = await Expense.aggregate([
      {
        $match: {
          user: userId,
          date: {
            $gte: new Date(currentYear, currentMonth - 1, 1),
            $lt: new Date(currentYear, currentMonth, 1)
          }
        }
      },
      {
        $group: {
          _id: "$category",
          total: { $sum: "$amount" }
        }
      },
      { $sort: { total: -1 } },
      { $limit: 3 }
    ]);

    const tips = [];

    // Generate tips based on spending
    if (topCategories.length > 0) {
      tips.push({
        category: topCategories[0]._id,
        tip: `Consider reducing spending on ${topCategories[0]._id}. Look for discounts or alternative options.`,
        priority: "high"
      });
    }

    // Generic tips
    tips.push({
      category: "General",
      tip: "Create a weekly meal plan to reduce food expenses.",
      priority: "medium"
    });

    tips.push({
      category: "General",
      tip: "Use the 30-day rule: wait 30 days before making non-essential purchases.",
      priority: "medium"
    });

    tips.push({
      category: "General",
      tip: "Review subscriptions monthly and cancel unused services.",
      priority: "low"
    });

    tips.push({
      category: "General",
      tip: "Set up automatic transfers to savings account on payday.",
      priority: "high"
    });

    res.json({ tips });
  } catch (error) {
    console.error("Saving tips error:", error);
    res.status(500).json({ message: "Server error getting saving tips" });
  }
};

