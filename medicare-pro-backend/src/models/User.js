const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
  },
  firstName: {
    type: String,
    required: true,
    trim: true,
  },
  lastName: {
    type: String,
    required: true,
    trim: true,
  },
  cnp: {
    type: String,
    required: true,
    unique: true,
    trim: true,
    validate: {
      validator: function (v) {
        return /^\d{13}$/.test(v);
      },
      message: "CNP trebuie sa aiba exact 13 cifre",
    },
  },
  age: {
    type: Number,
    required: true,
    min: [0, "Age cannot be negative"],
    max: [150, "Age seems invalid"],
  },
  sex: {
    type: String,
    required: true,
    enum: ["male", "female"],
    default: "male",
  },
  role: {
    type: String,
    enum: ["patient", "doctor"],
    default: "patient",
  },
  avatar: {
    type: String,
    default: null,
  },
  weight: {
    type: Number,
    min: 0,
    max: 300,
  },
  height: {
    type: Number,
    min: 0,
    max: 250,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("User", userSchema);
