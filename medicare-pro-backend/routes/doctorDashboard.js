const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const {
  getDashboardStats,
} = require("../controllers/doctorDashboardController");

// All routes are protected and require authentication
router.use(protect);

// Get dashboard statistics
router.get("/stats", getDashboardStats);

module.exports = router;
