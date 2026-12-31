const mongoose = require("mongoose");

const providerSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    name: {
      type: String,
      trim: true,
    },

    serviceName: {
      type: String,
      required: true,
    },

    description: {
      type: String,
    },

    experience: {
      type: Number,
      default: 0,
    },

    location: {
      type: String,
      required: true,
    },

    price: {
      type: Number,
      default: 0,
    },

    available: {
      type: Boolean,
      default: true,
    },

    rating: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Provider", providerSchema);

