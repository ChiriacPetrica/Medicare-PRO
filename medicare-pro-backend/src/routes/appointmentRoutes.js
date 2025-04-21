const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");

// Import appointment controller
const {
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
} = require("../controllers/appointmentController");

// All routes are protected and require authentication
router.use(protect);

// Doctor routes
router.get("/doctors", getDoctors);
router.get("/doctors/:doctorId/slots", getAvailableSlots);
router.get("/doctor", getDoctorAppointments);
router.patch("/:id/status", updateAppointmentStatus);
router.get("/:id/medical-record", getAppointmentMedicalRecord);

// Appointment routes
router.route("/").get(getAppointments).post(createAppointment);

router
  .route("/:id")
  .get(getAppointment)
  .put(updateAppointment)
  .delete(deleteAppointment);

// Patient specific routes
router.get("/patient/appointments", getPatientAppointments);

module.exports = router;
