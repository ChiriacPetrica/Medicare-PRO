const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const { createPaymentIntent } = require("../controllers/paymentController");
const { markAppointmentAsPaid } = require("../controllers/paymentController");

router.post("/create-intent", protect, createPaymentIntent);
router.patch("/mark-paid/:id", protect, markAppointmentAsPaid);

module.exports = router;
