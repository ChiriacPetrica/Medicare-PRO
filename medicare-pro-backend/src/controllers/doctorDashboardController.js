const Appointment = require("../models/Appointment");
const User = require("../models/User");
const MedicalRecord = require("../models/MedicalRecord");
const {
  startOfDay,
  endOfDay,
  subDays,
  format,
  startOfMonth,
  endOfMonth,
} = require("date-fns");
const { enGB } = require("date-fns/locale");
const mongoose = require("mongoose");
const { GridFSBucket } = require("mongodb");

const getMedicalRecordByUserId = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "doctor") {
      return res.status(403).json({ message: "Not authorized" });
    }

    const { userId } = req.params;

    const record = await MedicalRecord.findOne({ userId });
    if (!record) {
      return res.status(404).json({ message: "Medical record not found" });
    }

    res.json(record);
  } catch (error) {
    console.error("Error fetching medical record:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET uploaded files by userId (doctor only)
const getFilesByUserId = async (req, res) => {
  try {
    if (!req.user || req.user.role !== "doctor") {
      return res.status(403).json({ message: "Not authorized" });
    }

    const { userId } = req.params;
    const bucket = new GridFSBucket(mongoose.connection.db, {
      bucketName: "medicalFiles",
    });

    const files = await bucket
      .find({ "metadata.userId": new mongoose.Types.ObjectId(userId) })
      .toArray();

    res.json(files || []);
  } catch (error) {
    console.error("Error fetching files:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get dashboard statistics for a doctor
const getDashboardStats = async (req, res) => {
  try {
    const doctorId = req.user._id;
    const today = new Date();
    const startOfToday = startOfDay(today);
    const endOfToday = endOfDay(today);
    const startOfMonthDate = startOfMonth(today);
    const endOfMonthDate = endOfMonth(today);

    // Get today's appointments
    const todayAppointments = await Appointment.countDocuments({
      doctorId,
      startTime: { $gte: startOfToday, $lte: endOfToday },
    });

    // Get total appointments for the current month
    const totalAppointments = await Appointment.countDocuments({
      doctorId,
      startTime: { $gte: startOfMonthDate, $lte: endOfMonthDate },
    });

    // Get appointments by day for the last 7 days
    const appointmentsByDay = [];
    for (let i = 6; i >= 0; i--) {
      const date = subDays(today, i);
      const dayStart = startOfDay(date);
      const dayEnd = endOfDay(date);

      const count = await Appointment.countDocuments({
        doctorId,
        startTime: { $gte: dayStart, $lte: dayEnd },
      });

      appointmentsByDay.push({
        name: format(date, "EEEE", { locale: enGB }),
        appointments: count,
      });
    }

    // Get total patients
    const uniquePatients = await Appointment.distinct("userId", { doctorId });
    const totalPatients = uniquePatients.length;

    // Get patient demographics by age
    const patients = await User.find({ _id: { $in: uniquePatients } });
    const medicalRecords = await MedicalRecord.find({
      userId: { $in: uniquePatients },
    });

    const demographics = [
      { name: "18-30", value: 0 },
      { name: "31-45", value: 0 },
      { name: "46-60", value: 0 },
      { name: "60+", value: 0 },
    ];

    medicalRecords.forEach((record) => {
      if (record.age <= 30) demographics[0].value++;
      else if (record.age <= 45) demographics[1].value++;
      else if (record.age <= 60) demographics[2].value++;
      else demographics[3].value++;
    });

    // Get common conditions
    const conditions = [];
    const conditionCounts = {};

    medicalRecords.forEach((record) => {
      record.chronicConditions.forEach((condition) => {
        if (conditionCounts[condition]) {
          conditionCounts[condition]++;
        } else {
          conditionCounts[condition] = 1;
        }
      });
    });

    Object.entries(conditionCounts).forEach(([name, value]) => {
      conditions.push({ name, value });
    });

    // Sort conditions by value (descending) and take top 4
    conditions.sort((a, b) => b.value - a.value);
    const topConditions = conditions.slice(0, 4);

    // If there are fewer than 4 conditions, add an "Other" category
    if (topConditions.length < 4) {
      topConditions.push({ name: "Other", value: 0 });
    }

    // Get prescriptions by month for the last 6 months
    const prescriptions = [];
    const months = [
      "Jan",
      "Feb",
      "Mar",
      "Apr",
      "May",
      "Jun",
      "Jul",
      "Aug",
      "Sep",
      "Oct",
      "Nov",
      "Dec",
    ];

    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const monthStart = startOfMonth(monthDate);
      const monthEnd = endOfMonth(monthDate);

      const appointmentsWithMedications = await Appointment.find({
        doctorId,
        startTime: { $gte: monthStart, $lte: monthEnd },
        "medication.name": { $exists: true, $ne: "" },
      });

      prescriptions.push({
        month: months[monthDate.getMonth()],
        prescriptions: appointmentsWithMedications.length,
      });
    }

    res.json({
      appointments: {
        today: todayAppointments,
        total: totalAppointments,
        byDay: appointmentsByDay,
      },
      patients: {
        total: totalPatients,
        demographics,
      },
      conditions: topConditions,
      prescriptions,
    });
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    res.status(500).json({ message: "Error fetching dashboard statistics" });
  }
};

module.exports = {
  getDashboardStats,
  getMedicalRecordByUserId,
  getFilesByUserId,
};
