 const express = require("express");
const router = express.Router();
const Booking = require("../models/booking");
const Provider = require("../models/provider");
const sendBookingEmail = require("../config/email");

// Create a new booking
router.post("/", async (req, res) => {
  console.log("BOOKING API CALLED");
  console.log("BOOKING REQUEST BODY:", req.body);

  try {
    const {
      customer,
      provider,
      service,
      bookingDate,
      timeSlot,
    } = req.body;

    if (!customer || !provider || !service || !bookingDate || !timeSlot) {
      return res.status(400).json({
        success: false,
        message: "All booking details are required",
      });
    }

    const providerExists = await Provider.findById(provider)
      .populate("user", "name");

    if (!providerExists) {
      return res.status(404).json({
        success: false,
        message: "Provider not found",
      });
    }

    const User = require("../models/user");
    const customerExists = await User.findById(customer);

    if (!customerExists) {
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    const booking = new Booking({
      customer,
      customerName: customerExists.name,
      provider,
      providerName:
        providerExists.user?.name ||
        providerExists.name ||
        req.body.providerName ||
        "Unknown Provider",
      service,
      bookingDate,
      timeSlot,
    });
console.log("BOOKING DATA:", { provider, bookingDate, timeSlot });

const selectedDate = new Date(bookingDate);
selectedDate.setUTCHours(0, 0, 0, 0);

const nextDate = new Date(selectedDate);
nextDate.setUTCDate(nextDate.getUTCDate() + 1);

const existingBooking = await Booking.findOne({
  provider,
  bookingDate: {
    $gte: selectedDate,
    $lt: nextDate,
  },
  timeSlot: timeSlot.trim(),
  status: { $ne: "cancelled" },
});

if (existingBooking) {
  return res.status(409).json({
    success: false,
    message: "This provider is already booked for this time slot",
  });
}

   
    await booking.save();
    console.log("BOOKING SAVED - EMAIL PROCESS STARTING");
    try {
  await sendBookingEmail(customerExists.email, {
    service: service,
    providerName:
      providerExists.user?.name ||
      providerExists.name ||
      req.body.providerName ||
      "Unknown Provider",
    bookingDate: bookingDate,
    timeSlot: timeSlot,
    bookingId: booking._id.toString(),
  customerId: customer,
  providerId: provider,
  });

  console.log("Booking email sent successfully!");
} catch (emailError) {
  console.log("Email sending failed:", emailError.message);
}


    res.status(201).json({
      success: true,
      message: "Booking saved successfully",
      booking,
    });

  } catch (error) {
    res.status(error.code === 11000 ? 409 : 500).json({
      success: false,
      message:
        error.code === 11000
          ? "This time slot is already booked"
          : error.message,
    });
  }
});


// Get all bookings
router.get("/", async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("customer")
      .populate({
  path: "provider",
  populate: {
    path: "user",
    select: "name email",
  },
});


    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;

