const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const dotenv = require("dotenv");
const path = require("path");
const Grid = require("gridfs-stream");

// Load environment variables
dotenv.config();

// Create Express app
const app = express();

// Middleware
app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionsSuccessStatus: 200,
  })
);

app.use(express.json());

// MongoDB Connection
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("Connected to MongoDB Atlas"))
  .catch((err) => console.error("MongoDB connection error:", err));

// Initialize GridFS
let gfs;
const conn = mongoose.connection;
conn.once("open", () => {
  console.log("MongoDB connection established");
  gfs = Grid(conn.db, mongoose.mongo);
  gfs.collection("medicalRecords");
  console.log("GridFS initialized");
});
app.options("*", cors());

app.use("/api/auth", require("./src/routes/auth"));
app.use("/api/user", require("./src/routes/user"));
app.use("/api/appointments", require("./src/routes/appointmentRoutes"));
app.use("/api/doctor", require("./src/routes/doctorDashboard"));
app.use("/api/payment-methods", require("./src/routes/paymentMethod"));
app.use("/api/payment", require("./src/routes/payment"));
app.use("/api/messages", require("./src/routes/messageRoutes"));

app.get("/", (req, res) => {
  res.json({ message: "Welcome to Medicare Pro API" });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
