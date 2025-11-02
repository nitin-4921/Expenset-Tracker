const express = require("express");
const router = express.Router();
const { downloadCSV, downloadPDF } = require("../controllers/downloadController");
const protect = require("../middleware/authMiddleware");

router.get("/csv", protect, downloadCSV);
router.get("/pdf", protect, downloadPDF);

module.exports = router;

