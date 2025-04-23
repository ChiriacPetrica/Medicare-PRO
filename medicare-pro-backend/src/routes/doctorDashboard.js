const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const { GridFSBucket } = require("mongodb");

const { protect } = require("../middleware/auth");
const {
  getDashboardStats,
  getMedicalRecordByUserId,
  getFilesByUserId,
} = require("../controllers/doctorDashboardController");

// All routes are protected and require authentication
router.use(protect);

// Get dashboard statistics
router.get("/stats", getDashboardStats);
router.get("/medical-record/:userId", protect, getMedicalRecordByUserId);
router.get("/documents/:userId", protect, getFilesByUserId);
router.get("/medical-record/download/:filename", protect, async (req, res) => {
  try {
    if (!req.user || req.user.role !== "doctor") {
      return res.status(403).json({ msg: "Not authorized" });
    }

    const bucket = new GridFSBucket(mongoose.connection.db, {
      bucketName: "medicalFiles",
    });

    const file = await bucket.find({ filename: req.params.filename }).next();

    if (!file) {
      return res.status(404).json({ msg: "File not found" });
    }

    res.set("Content-Type", file.contentType || "application/pdf");
    res.set(
      "Content-Disposition",
      `inline; filename="${file.metadata.originalName}"`
    );
    bucket.openDownloadStreamByName(file.filename).pipe(res);
  } catch (err) {
    console.error("Doctor download error:", err);
    res.status(500).send("Server Error");
  }
});

module.exports = router;
