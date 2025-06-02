const express = require("express");
const router = express.Router();
const Message = require("../models/Message");
const { protect } = require("../middleware/auth");

router.get("/:user1Id/:user2Id", protect, async (req, res) => {
  try {
    const { user1Id, user2Id } = req.params;

    const messages = await Message.find({
      $or: [
        { senderId: user1Id, receiverId: user2Id },
        { senderId: user2Id, receiverId: user1Id },
      ],
    }).sort("timestamp");

    res.json(messages);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch messages" });
  }
});

// Send a new message
router.post("/", protect, async (req, res) => {
  const { receiverId, content } = req.body;
  try {
    const message = await Message.create({
      senderId: req.user.id, // Automatically from token
      receiverId,
      content,
    });
    res.status(201).json(message);
  } catch (err) {
    res.status(400).json({ message: "Failed to send message" });
  }
});

module.exports = router;
