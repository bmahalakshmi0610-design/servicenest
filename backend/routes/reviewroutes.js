const express = require("express");
const crypto = require("crypto");
const router = express.Router();

const Review = require("../models/review");
const Booking = require("../models/booking");
const Provider = require("../models/provider");

// Add Review
router.post("/", async (req, res) => {
  try {
    const { booking, customer, provider, rating, comment } = req.body;

  if (!booking || !customer || !provider || rating == null) {
  return res.status(400).json({
    message: "Please provide all review details",
  });
}

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        message: "Rating must be between 1 and 5",
      });
    }

    const bookingExists = await Booking.findById(booking);

    if (!bookingExists) {
      return res.status(404).json({
        message: "Booking not found",
      });
    }

    if (
      bookingExists.customer.toString() !== customer ||
      bookingExists.provider.toString() !== provider
    ) {
      return res.status(403).json({
        message: "Invalid booking details",
      });
    }

    const review = new Review({
  booking,
  customer,
  provider,
  rating,
  comment: comment || "",
});

    await review.save();

    // Update provider average rating
    const reviews = await Review.find({ provider });

    const averageRating =
      reviews.reduce((total, item) => total + item.rating, 0) /
      reviews.length;

    await Provider.findByIdAndUpdate(provider, {
      rating: Number(averageRating.toFixed(1)),
    });

    res.status(201).json({
      success: true,
      message: "Review submitted successfully",
      review,
    });
  } catch (error) {
    res.status(error.code === 11000 ? 409 : 500).json({
      message:
        error.code === 11000
          ? "You have already reviewed this booking"
          : "Failed to submit review",
      error: error.message,
    });
  }
});

// Email Star Rating
router.get("/email-rating", async (req, res) => {
  try {
    const { booking, customer, provider, rating, token } = req.query;

    if (!booking || !customer || !provider || !rating || !token) {
      return res.status(400).send("Invalid rating link");
    }

    const ratingValue = Number(rating);

    if (!Number.isInteger(ratingValue) || ratingValue < 1 || ratingValue > 5) {
      return res.status(400).send("Invalid rating");
    }

    const secret = process.env.EMAIL_RATING_SECRET;

    if (!secret) {
      return res.status(500).send("Rating security is not configured");
    }

    const expectedToken = crypto
      .createHmac("sha256", secret)
      .update(`${booking}:${customer}:${provider}:${ratingValue}`)
      .digest("hex");

    const tokenBuffer = Buffer.from(token, "hex");
    const expectedBuffer = Buffer.from(expectedToken, "hex");

    if (
      tokenBuffer.length !== expectedBuffer.length ||
      !crypto.timingSafeEqual(tokenBuffer, expectedBuffer)
    ) {
      return res.status(403).send("Invalid rating link");
    }

    const bookingExists = await Booking.findById(booking);

    if (!bookingExists) {
      return res.status(404).send("Booking not found");
    }

    if (
      bookingExists.customer.toString() !== customer ||
      bookingExists.provider.toString() !== provider
    ) {
      return res.status(403).send("Invalid booking details");
    }

    const existingReview = await Review.findOne({ booking });

    if (existingReview) {
      return res.status(409).send("This booking has already been rated");
    }

    await Review.create({
      booking,
      customer,
      provider,
      rating: ratingValue,
      comment: "",
    });

    const reviews = await Review.find({ provider });

    const averageRating =
      reviews.reduce((total, item) => total + item.rating, 0) /
      reviews.length;

    await Provider.findByIdAndUpdate(provider, {
      rating: Number(averageRating.toFixed(1)),
    });

    res.send("Thank you! Your rating has been submitted successfully.");

  } catch (error) {
    console.log("Email rating error:", error.message);
    res.status(500).send("Failed to submit rating");
  }
});



// Get reviews by provider
router.get("/:providerId", async (req, res) => {
  try {
    const reviews = await Review.find({
      provider: req.params.providerId,
    }).populate("customer", "name");

    res.status(200).json(reviews);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch reviews",
      error: error.message,
    });
  }
});

module.exports = router;