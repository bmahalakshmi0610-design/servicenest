const express = require("express");
const router = express.Router();

const Provider = require("../models/provider");

// Add new provider
router.post("/", async (req, res) => {
  try {
    const provider = new Provider(req.body);
    await provider.save();

    res.status(201).json({
      message: "Provider added successfully",
      provider,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to add provider",
      error: error.message,
    });
  }
});


// Get all providers
router.get("/", async (req, res) => {
  try {
    const providers = await Provider.find()
      .populate("user", "name email");

    res.status(200).json(providers);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch providers",
      error: error.message,
    });
  }
});

// Get providers by service name
router.get("/service/:name", async (req, res) => {
  try {
    const providers = await Provider.find({
      serviceName: {
        $regex: req.params.name,
        $options: "i",
      },
    }).populate("user", "name email");

    res.status(200).json(providers);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch service providers",
      error: error.message,
    });
  }
});


module.exports = router;

