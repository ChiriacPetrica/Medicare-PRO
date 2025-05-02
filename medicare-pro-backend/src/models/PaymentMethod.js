const mongoose = require("mongoose");

const paymentMethodSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  cardNumberMasked: { type: String, required: true },
  cardholderName: { type: String, required: true },
  expiry: { type: String, required: true },
  brand: { type: String, required: true },
  addedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("PaymentMethod", paymentMethodSchema);
