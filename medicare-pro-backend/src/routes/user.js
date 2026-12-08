const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const User = require("../models/User");
const MedicalRecord = require("../models/MedicalRecord");
const mongoose = require("mongoose");
const multer = require("multer");
const { GridFSBucket } = require("mongodb");
const { Readable } = require("stream");

// Multer memory storage
const upload = multer({ storage: multer.memoryStorage() });

// @route   GET api/user/profile
router.get("/profile", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// @route   PUT api/user/profile
router.put("/profile", protect, async (req, res) => {
  const { firstName, lastName, email, age, weight, height } = req.body;
  try {
    let user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ msg: "User not found" });

    if (email !== user.email) {
      const existingUser = await User.findOne({ email });
      if (existingUser)
        return res.status(400).json({ msg: "Email already exists" });
    }

    const updateFields = {};
    if (firstName) updateFields.firstName = firstName;
    if (lastName) updateFields.lastName = lastName;
    if (email) updateFields.email = email;
    if (age !== undefined) updateFields.age = age;

    user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updateFields },
      { new: true, runValidators: false }
    ).select("-password");

    if (weight !== undefined || height !== undefined) {
      let medicalRecord = await MedicalRecord.findOne({ userId: req.user.id });
      if (!medicalRecord) {
        medicalRecord = new MedicalRecord({
          userId: req.user.id,
          weight,
          height,
        });
      } else {
        if (weight !== undefined) medicalRecord.weight = weight;
        if (height !== undefined) medicalRecord.height = height;
      }
      await medicalRecord.save();
    }

    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send("Server Error");
  }
});

// GET medical record
router.get("/medical-record", protect, async (req, res) => {
  try {
    const medicalRecord = await MedicalRecord.findOne({ userId: req.user._id });
    if (!medicalRecord)
      return res.status(404).json({ msg: "Medical record not found" });
    res.json(medicalRecord);
  } catch (err) {
    console.error("Error in medical record route:", err);
    res.status(500).json({ msg: "Server Error", error: err.message });
  }
});

// CREATE medical record
router.post("/medical-record", protect, async (req, res) => {
  const {
    bloodType,
    age,
    weight,
    height,
    allergies,
    chronicConditions,
    surgeries,
    medications,
    observations,
  } = req.body;
  try {
    const existingRecord = await MedicalRecord.findOne({ userId: req.user.id });
    if (existingRecord)
      return res.status(400).json({ msg: "Medical record already exists" });

    const medicalRecord = new MedicalRecord({
      userId: req.user.id,
      bloodType: bloodType || "O+",
      age: age || 0,
      weight: weight || 0,
      height: height || 0,
      allergies: allergies || [],
      chronicConditions: chronicConditions || [],
      surgeries: surgeries || [],
      medications: medications || [],
      observations: observations || "",
      lastUpdated: Date.now(),
    });

    await medicalRecord.save();
    res.status(201).json(medicalRecord);
  } catch (err) {
    console.error("Error creating medical record:", err);
    res.status(500).json({ msg: "Server Error", error: err.message });
  }
});

// UPDATE medical record
router.put("/medical-record", protect, async (req, res) => {
  const {
    bloodType,
    age,
    weight,
    height,
    allergies,
    chronicConditions,
    surgeries,
    medications,
    observations,
  } = req.body;
  try {
    let record = await MedicalRecord.findOne({ userId: req.user.id });
    if (!record) {
      record = new MedicalRecord({
        userId: req.user.id,
        bloodType: bloodType || "O+",
        age,
        weight,
        height,
        allergies,
        chronicConditions,
        surgeries,
        medications,
        observations,
        lastUpdated: Date.now(),
      });
    } else {
      if (bloodType) record.bloodType = bloodType;
      if (age !== undefined) record.age = age;
      if (weight !== undefined) record.weight = weight;
      if (height !== undefined) record.height = height;
      if (allergies) record.allergies = allergies;
      if (chronicConditions) record.chronicConditions = chronicConditions;
      if (surgeries) record.surgeries = surgeries;
      if (medications) record.medications = medications;
      if (observations !== undefined) record.observations = observations;
      record.lastUpdated = Date.now();
    }

    await record.save();
    res.json(record);
  } catch (err) {
    console.error("Error updating medical record:", err);
    res.status(500).json({ msg: "Server Error", error: err.message });
  }
});

// PUT /api/user/medical-record/:userId
router.put("/medical-record/:userId", protect, async (req, res) => {
  if (req.user.role !== "doctor") {
    return res.status(403).json({ message: "Access denied" });
  }

  const { userId } = req.params;
  const {
    bloodType,
    age,
    weight,
    height,
    allergies,
    chronicConditions,
    surgeries,
    medications,
    observations,
  } = req.body;

  try {
    let record = await MedicalRecord.findOne({ userId });

    if (!record) {
      record = new MedicalRecord({
        userId,
        bloodType: bloodType || "O+",
        age,
        weight,
        height,
        allergies,
        chronicConditions,
        surgeries,
        medications,
        observations,
        lastUpdated: Date.now(),
      });
    } else {
      if (bloodType) record.bloodType = bloodType;
      if (age !== undefined) record.age = age;
      if (weight !== undefined) record.weight = weight;
      if (height !== undefined) record.height = height;
      if (allergies) record.allergies = allergies;
      if (chronicConditions) record.chronicConditions = chronicConditions;
      if (surgeries) record.surgeries = surgeries;
      if (medications) record.medications = medications;
      if (observations !== undefined) record.observations = observations;
      record.lastUpdated = Date.now();
    }

    await record.save();
    res.json(record);
  } catch (err) {
    console.error("Doctor update error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/patients", protect, async (req, res) => {
  try {
    if (req.user.role !== "doctor") {
      return res.status(403).json({ message: "Access denied" });
    }

    const patients = await User.find({ role: "patient" }).select("-password");
    res.json(patients);
  } catch (err) {
    console.error("Error fetching patients:", err);
    res.status(500).send("Server Error");
  }
});

// UPLOAD medical PDF
router.post(
  "/medical-record/pdf",
  protect,
  upload.single("file"),
  async (req, res) => {
    try {
      if (!req.file)
        return res.status(400).json({ message: "No file uploaded" });

      const bucket = new GridFSBucket(mongoose.connection.db, {
        bucketName: "medicalFiles",
      });
      const readableStream = Readable.from(req.file.buffer);
      const uploadStream = bucket.openUploadStream(`${req.file.originalname}`, {
        metadata: {
          userId: req.user._id,
          originalName: req.file.originalname,  
          type: "medicalRecord",
        },
      });

      readableStream
        .pipe(uploadStream)
        .on("error", (err) => {
          console.error("Upload error:", err);
          res.status(500).json({ message: "Upload failed" });
        })
        .on("finish", () => {
          res
            .status(201)
            .json({ message: "File uploaded", fileId: uploadStream.id });
        });
    } catch (err) {
      console.error("UploadPDF error:", err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

// UPLOAD avatar image
router.post("/avatar", protect, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });

    const bucket = new GridFSBucket(mongoose.connection.db, {
      bucketName: "avatars",
    });

    const readableStream = Readable.from(req.file.buffer);
    const filename = `avatar-${req.user._id}-${Date.now()}-${
      req.file.originalname
    }`;

    const uploadStream = bucket.openUploadStream(filename, {
      contentType: req.file.mimetype,
      metadata: {
        userId: req.user._id,
        originalName: req.file.originalname,
        type: "avatar",
      },
    });

    readableStream
      .pipe(uploadStream)
      .on("error", (err) => {
        console.error("Avatar upload error:", err);
        res.status(500).json({ message: "Upload failed" });
      })
      .on("finish", async () => {
        const baseUrl = "https://medicare-pro.onrender.com";
        const avatarUrl = `${baseUrl}/api/user/avatar/${uploadStream.id}`;
        await User.findByIdAndUpdate(req.user._id, { avatar: avatarUrl });

        res.status(201).json({
          message: "Avatar uploaded",
          url: avatarUrl,
        });
      });
  } catch (err) {
    console.error("Upload avatar error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/avatar/:id", async (req, res) => {
  try {
    const fileId = new mongoose.Types.ObjectId(req.params.id);

    const bucket = new GridFSBucket(mongoose.connection.db, {
      bucketName: "avatars",
    });

    const files = await bucket.find({ _id: fileId }).toArray();
    if (!files || files.length === 0) {
      return res.status(404).json({ message: "Avatar not found" });
    }

    const file = files[0];
    res.set("Content-Type", file.contentType || "image/jpeg"); // safe fallback

    const downloadStream = bucket.openDownloadStream(fileId);

    downloadStream
      .on("error", (err) => {
        console.error("Download error:", err);
        res.status(500).json({ message: "Download error" });
      })
      .pipe(res);
  } catch (err) {
    console.error("Server error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/:id", protect, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  } catch (err) {
    console.error("Error fetching user:", err);
    res.status(500).json({ message: "Server error" });
  }
});

// GET all user's files
router.get("/medical-record/files", protect, async (req, res) => {
  try {
    const bucket = new GridFSBucket(mongoose.connection.db, {
      bucketName: "medicalFiles",
    });
    const files = await bucket
      .find({ "metadata.userId": req.user._id })
      .toArray();
    res.json(files || []);
  } catch (err) {
    console.error("Error fetching files:", err);
    res.json([]);
  }
});

// DOWNLOAD file
router.get("/medical-record/download/:filename", protect, async (req, res) => {
  try {
    const bucket = new GridFSBucket(mongoose.connection.db, {
      bucketName: "medicalFiles",
    });
    const file = await bucket.find({ filename: req.params.filename }).next();

    if (!file || file.metadata.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ msg: "Not authorized or file not found" });
    }

    res.set("Content-Type", file.contentType || "application/pdf");
    res.set(
      "Content-Disposition",
      `attachment; filename=\"${file.metadata.originalName}\"`
    );
    bucket.openDownloadStreamByName(file.filename).pipe(res);
  } catch (err) {
    console.error("Error downloading file:", err);
    res.status(500).send("Server Error");
  }
});

// DELETE file
router.delete("/medical-record/:filename", protect, async (req, res) => {
  try {
    const bucket = new GridFSBucket(mongoose.connection.db, {
      bucketName: "medicalFiles",
    });
    const file = await bucket.find({ filename: req.params.filename }).next();

    if (!file || file.metadata.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ msg: "Not authorized or file not found" });
    }

    await bucket.delete(file._id);
    res.json({ msg: "File deleted" });
  } catch (err) {
    console.error("Error deleting file:", err);
    res.status(500).send("Server Error");
  }
});

const PDFDocument = require("pdfkit");

router.get("/medical-record/pdf", protect, async (req, res) => {
  try {
    const record = await MedicalRecord.findOne({
      userId: req.user._id,
    }).populate("userId"); // Assuming userId is a reference to the User model

    if (!record) {
      return res.status(404).json({ message: "Medical record does not exist" });
    }

    const user = record.userId; // Access the user information

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", "inline; filename=medical-record.pdf");

    const doc = new PDFDocument({ margin: 50 });
    doc.pipe(res);

    // === Header ===
    doc
      .fontSize(18)
      .fillColor("#000")
      .text("Medical Record", { align: "center" })
      .moveDown(0.5);

    doc
      .fontSize(12)
      .fillColor("#444")
      .text(`Generated on: ${new Date().toLocaleDateString("en-GB")}`, {
        align: "right",
      })
      .moveDown(1.5);

    // === Section: Basic information ===
    doc
      .fontSize(14)
      .fillColor("#000")
      .text("1. Basic information", { underline: true })
      .moveDown(0.8);

    // Add user information
    doc
      .fontSize(12)
      .text(`First name: ${user.firstName}`)
      .text(`Last name: ${user.lastName}`)
      .text(`Personal ID (CNP): ${user.cnp}`)
      .text(`Age: ${record.age} years`)
      .text(`Blood type: ${record.bloodType}`)
      .text(`Weight: ${record.weight} kg`)
      .text(`Height: ${record.height} cm`)
      .moveDown(1.2);

    // === Section: Medical history ===
    doc
      .fontSize(14)
      .text("2. Medical history", { underline: true })
      .moveDown(0.8);

    doc
      .fontSize(12)
      .text(`Allergies: ${record.allergies?.join(", ") || "N/A"}`)
      .text(
        `Chronic conditions: ${record.chronicConditions?.join(", ") || "N/A"}`
      )
      .text(
        `Surgeries: ${record.surgeries?.join(", ") || "N/A"}`
      )
      .text(
        `Medications: ${record.medications?.join(", ") || "N/A"}`
      )
      .moveDown(1.2);

    // === Section: Notes ===
    doc
      .fontSize(14)
      .text("3. General notes", { underline: true })
      .moveDown(0.8);

    doc
      .fontSize(12)
      .text(`Notes: ${record.observations || "N/A"}`)
      .text(
        `Last updated: ${
          record.lastUpdated
            ? new Date(record.lastUpdated).toLocaleDateString("en-GB")
            : "N/A"
        }`
      )
      .moveDown(2);

    // === Footer / Disclaimer ===
    doc
      .fontSize(10)
      .fillColor("gray")
      .text(
        "This document was generated automatically by the Medicare PRO system and is for information only.",
        { align: "center" }
      )
      .moveDown(0.3)
      .text(
        "It is not valid without the signature and stamp of an authorized medical facility.",
        { align: "center" }
      );

    doc.end();
  } catch (err) {
    console.error("Error generating PDF:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
