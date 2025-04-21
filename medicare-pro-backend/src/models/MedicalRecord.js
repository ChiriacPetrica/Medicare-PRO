const mongoose = require("mongoose");

const medicalRecordSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  bloodType: {
    type: String,
    enum: ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"],
    required: true,
  },
  age: {
    type: Number,
    min: 0,
    max: 120,
    default: 0,
  },
  weight: {
    type: Number,
    min: 0,
    max: 300,
    default: 0,
  },
  height: {
    type: Number,
    min: 0,
    max: 250,
    default: 0,
  },
  allergies: [
    {
      type: String,
    },
  ],
  chronicConditions: [
    {
      type: String,
    },
  ],
  surgeries: [
    {
      type: String,
    },
  ],
  medications: [
    {
      type: String,
    },
  ],
  observations: {
    type: String,
  },
  lastUpdated: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("MedicalRecord", medicalRecordSchema);
