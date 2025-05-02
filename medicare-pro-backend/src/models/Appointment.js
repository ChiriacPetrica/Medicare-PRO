const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  startTime: {
    type: Date,
    required: true,
  },
  endTime: {
    type: Date,
    required: true,
  },
  status: {
    type: String,
    enum: ["confirmată", "finalizată", "anulată"],
    default: "confirmată",
  },
  notes: {
    type: String,
    default: "",
  },
  medication: {
    name: {
      type: String,
      default: "",
    },
    dosage: {
      type: String,
      default: "",
    },
    instructions: {
      type: String,
      default: "",
    },
  },
  isPaid: { type: Boolean, default: false },
  paidAt: { type: Date, default: null },
  paymentIntentId: { type: String },
  amount: { type: Number, default: 0 },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Index to ensure no overlapping appointments for the same doctor
appointmentSchema.index(
  { doctorId: 1, startTime: 1, endTime: 1 },
  { unique: true }
);

module.exports = mongoose.model("Appointment", appointmentSchema);
