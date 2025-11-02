const express = require("express");
const router = express.Router();
const { getInsights, getSavingTips } = require("../controllers/insightsController");
const protect = require("../middleware/authMiddleware");

router.get("/", protect, getInsights);
router.get("/tips", protect, getSavingTips);

module.exports = router;

