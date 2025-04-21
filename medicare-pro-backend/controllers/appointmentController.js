const Appointment = require("../models/Appointment");
const User = require("../models/User");
const MedicalRecord = require("../models/MedicalRecord");
const { addMinutes, startOfDay, endOfDay, parseISO } = require("date-fns");

// Get all doctors
const getDoctors = async (req, res) => {
  try {
    const doctors = await User.find({ role: "doctor" }).select("-password");
    res.json(doctors);
  } catch (error) {
    console.error("Error fetching doctors:", error);
    res.status(500).json({ message: "Error fetching doctors" });
  }
};

// Get available time slots for a doctor on a specific date
const getAvailableSlots = async (req, res) => {
  try {
    const { doctorId } = req.params;
    const { date } = req.query;

    if (!date) {
      return res.status(400).json({ message: "Date is required" });
    }

    const selectedDate = parseISO(date);
    const startOfSelectedDay = startOfDay(selectedDate);
    const endOfSelectedDay = endOfDay(selectedDate);

    // Get all appointments for the doctor on the selected date
    const appointments = await Appointment.find({
      doctorId,
      startTime: { $gte: startOfSelectedDay, $lte: endOfSelectedDay },
      status: "scheduled",
    });

    // Generate all possible 30-minute slots from 9:00 to 17:00
    const slots = [];
    const startHour = 9;
    const endHour = 17;
    const slotDuration = 30; // minutes

    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += slotDuration) {
        const startTime = new Date(selectedDate);
        startTime.setHours(hour, minute, 0, 0);
        const endTime = addMinutes(startTime, slotDuration);

        // Check if the slot is available (not booked)
        const isBooked = appointments.some(
          (appointment) =>
            (startTime >= appointment.startTime &&
              startTime < appointment.endTime) ||
            (endTime > appointment.startTime && endTime <= appointment.endTime)
        );

        slots.push({
          id: `${doctorId}-${startTime.toISOString()}`,
          doctorId,
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
          isAvailable: !isBooked,
        });
      }
    }

    res.json(slots);
  } catch (error) {
    console.error("Error fetching available slots:", error);
    res.status(500).json({ message: "Error fetching available slots" });
  }
};

// Create new appointment
const createAppointment = async (req, res) => {
  try {
    const appointment = new Appointment({
      ...req.body,
      userId: req.user.id,
    });

    await appointment.save();
    res.status(201).json(appointment);
  } catch (error) {
    console.error("Create appointment error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get all appointments
const getAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({ userId: req.user.id });
    res.json(appointments);
  } catch (error) {
    console.error("Get appointments error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get single appointment
const getAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    res.json(appointment);
  } catch (error) {
    console.error("Get appointment error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Update appointment
const updateAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true }
    );

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    res.json(appointment);
  } catch (error) {
    console.error("Update appointment error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Delete appointment
const deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    res.json({ message: "Appointment removed" });
  } catch (error) {
    console.error("Delete appointment error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get patient's appointments
const getPatientAppointments = async (req, res) => {
  try {
    const userId = req.user.id;
    const appointments = await Appointment.find({ userId })
      .populate("doctorId", "firstName lastName")
      .sort({ startTime: 1 });
    res.json(appointments);
  } catch (error) {
    console.error("Error fetching patient appointments:", error);
    res.status(500).json({ message: "Error fetching appointments" });
  }
};

// Get doctor's appointments
const getDoctorAppointments = async (req, res) => {
  try {
    // Check if user is authenticated and is a doctor
    if (!req.user || req.user.role !== "doctor") {
      return res
        .status(403)
        .json({ message: "Not authorized. Doctor access required." });
    }

    const doctorId = req.user.id;

    // Get all appointments for this doctor
    const appointments = await Appointment.find({ doctorId })
      .populate("userId", "firstName lastName")
      .sort({ startTime: 1 });

    res.json(appointments);
  } catch (error) {
    console.error("Error fetching doctor appointments:", error);
    res.status(500).json({ message: "Error fetching appointments" });
  }
};

// Update appointment status
const updateAppointmentStatus = async (req, res) => {
  try {
    // Check if user is authenticated and is a doctor
    if (!req.user || req.user.role !== "doctor") {
      return res
        .status(403)
        .json({ message: "Not authorized. Doctor access required." });
    }

    const { id } = req.params;
    const { action } = req.body;

    // Verify the appointment belongs to the logged-in doctor
    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    if (appointment.doctorId.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Not authorized to update this appointment" });
    }

    // Update status based on action
    if (action === "accept") {
      appointment.status = "acceptată";
    } else if (action === "reject") {
      appointment.status = "anulată";
    } else {
      return res.status(400).json({ message: "Invalid action" });
    }

    await appointment.save();
    res.json(appointment);
  } catch (error) {
    console.error("Error updating appointment status:", error);
    res.status(500).json({ message: "Error updating appointment status" });
  }
};

// Get medical record for an appointment
const getAppointmentMedicalRecord = async (req, res) => {
  try {
    // Check if user is authenticated and is a doctor
    if (!req.user || req.user.role !== "doctor") {
      return res
        .status(403)
        .json({ message: "Not authorized. Doctor access required." });
    }

    const { id } = req.params;

    // Find the appointment and verify it belongs to the logged-in doctor
    const appointment = await Appointment.findById(id);
    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    if (appointment.doctorId.toString() !== req.user.id) {
      return res
        .status(403)
        .json({ message: "Not authorized to access this appointment" });
    }

    // Get the patient's medical record
    const medicalRecord = await MedicalRecord.findOne({
      userId: appointment.userId,
    });
    if (!medicalRecord) {
      return res.status(404).json({ message: "Medical record not found" });
    }

    res.json(medicalRecord);
  } catch (error) {
    console.error("Error fetching medical record:", error);
    res.status(500).json({ message: "Error fetching medical record" });
  }
};

module.exports = {
  getDoctors,
  getAvailableSlots,
  createAppointment,
  getAppointments,
  getAppointment,
  updateAppointment,
  deleteAppointment,
  getPatientAppointments,
  getDoctorAppointments,
  updateAppointmentStatus,
  getAppointmentMedicalRecord,
};
