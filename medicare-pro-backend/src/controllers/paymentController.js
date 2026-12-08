const PaymentMethod = require("../models/PaymentMethod");
const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
const Appointment = require("../models/Appointment");

const markAppointmentAsPaid = async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found." });
    }

    appointment.isPaid = true;
    appointment.paidAt = new Date();

    await appointment.save();

    res.status(200).json({ message: "Appointment marked as paid." });
  } catch (error) {
    console.error("markAsPaid error:", error);
    res.status(500).json({ message: "Error updating payment." });
  }
};

const createPaymentIntent = async (req, res) => {
  try {
    const { appointmentId } = req.body;
    const userId = req.user.id;

    const appointment = await Appointment.findOne({
      _id: appointmentId,
      userId,
    });

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found." });
    }

    if (appointment.isPaid) {
      return res
        .status(400)
        .json({ message: "This appointment has already been paid." });
    }

    if (appointment.paymentIntentId) {
      const existingIntent = await stripe.paymentIntents.retrieve(
        appointment.paymentIntentId
      );
      if (existingIntent.status === "succeeded") {
        return res
          .status(400)
          .json({ message: "This appointment has already been paid." });
      }
    }

    const amount = 5000; // 50 RON

    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency: "ron",
      metadata: {
        appointmentId: appointment._id.toString(),
        userId: userId,
      },
    });

    appointment.amount = amount;
    appointment.paymentIntentId = paymentIntent.id;
    await appointment.save();

    res.status(200).json({ clientSecret: paymentIntent.client_secret });
  } catch (error) {
    console.error("Stripe create intent error:", error);
    res.status(500).json({ message: "Error initializing payment." });
  }
};

const addPaymentMethod = async (req, res) => {
  try {
    const { cardNumber, cardholderName, expiry, cvv, brand } = req.body;
    const userId = req.user.id;

    const cardNumberMasked = "**** **** **** " + cardNumber.slice(-4);

    const method = await PaymentMethod.create({
      userId,
      cardNumberMasked: "**** **** **** " + cardNumber.slice(-4),
      cardholderName,
      expiry,
      brand: brand || "unknown",
    });

    res.status(201).json(method);
  } catch (error) {
    console.error("Add payment method error:", error);
    res.status(500).json({ message: "Error saving payment method" });
  }
};

const getUserPaymentMethods = async (req, res) => {
  try {
    const userId = req.user.id;

    const methods = await PaymentMethod.find({ userId }).sort({ addedAt: -1 });

    res.json(methods);
  } catch (error) {
    console.error("Error fetching payment methods:", error);
    res.status(500).json({ message: "Server error" });
  }
};

const deletePaymentMethod = async (req, res) => {
  try {
    const method = await PaymentMethod.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!method) {
      return res.status(404).json({ message: "Card not found" });
    }

    res.json({ message: "Payment method deleted" });
  } catch (error) {
    console.error("Delete payment method error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  addPaymentMethod,
  getUserPaymentMethods,
  deletePaymentMethod,
  createPaymentIntent,
  markAppointmentAsPaid,
};
