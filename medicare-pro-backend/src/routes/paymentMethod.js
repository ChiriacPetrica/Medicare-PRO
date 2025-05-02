const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/auth");
const {
  addPaymentMethod,
  getUserPaymentMethods,
  deletePaymentMethod,
} = require("../controllers/paymentController");

router.post("/", protect, addPaymentMethod);
router.get("/", protect, getUserPaymentMethods);
router.delete("/:id", protect, deletePaymentMethod);

module.exports = router;
