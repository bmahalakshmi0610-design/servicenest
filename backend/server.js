const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());

// Provider Routes
const providerRoutes = require("./routes/providerroutes");
app.use("/api/providers", providerRoutes);

// User Routes
const userRoutes = require("./routes/userroutes");
app.use("/api/users", userRoutes);

// Auth Routes
const authRoutes = require("./routes/authroutes");
app.use("/api/auth", authRoutes);

// Booking Routes
const bookingRoutes = require("./routes/bookingroutes");
app.use("/api/bookings", bookingRoutes);

// Review Routes
const reviewRoutes = require("./routes/reviewroutes");
app.use("/api/reviews", reviewRoutes);

// Home Route
app.get("/", (req, res) => {
  res.send("ServiceNest Backend is Running!");
});

// MongoDB Connection
const connectDB = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing in .env file");
    }

    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 15000,
      connectTimeoutMS: 15000,
    });

    console.log("MongoDB Connected Successfully!");

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`ServiceNest Backend running on port ${PORT}`);
    });

  } catch (error) {
    console.error("MongoDB Connection Failed!");
    console.error("Error Name:", error.name);
    console.error("Error Message:", error.message);
  }
};

connectDB();

