const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
require("dotenv").config();

const User = require("./models/user");
const Provider = require("./models/provider");

const providers = [
  { name: "Arun Kumar", service: "Electrician", rating: 4.8, price: 299, time: "30 min" },
  { name: "Sathish", service: "Electrician", rating: 4.7, price: 349, time: "40 min" },
  { name: "Praveen", service: "Electrician", rating: 4.9, price: 399, time: "25 min" },
  { name: "Ramesh Kumar", service: "Plumber", rating: 4.9, price: 249, time: "20 min" },
  { name: "Suresh", service: "Plumber", rating: 4.6, price: 299, time: "30 min" },
  { name: "Manikandan", service: "Plumber", rating: 4.8, price: 349, time: "25 min" },
  { name: "Vijay Services", service: "AC Repair", rating: 4.9, price: 399, time: "45 min" },
  { name: "Cool Care Services", service: "AC Repair", rating: 4.7, price: 449, time: "40 min" },
  { name: "Madhan", service: "AC Repair", rating: 4.8, price: 499, time: "30 min" },
  { name: "Suresh Cleaning", service: "Cleaning", rating: 4.7, price: 499, time: "1 hour" },
  { name: "CleanPro Services", service: "Cleaning", rating: 4.8, price: 599, time: "45 min" },
  { name: "Kumar Cleaning", service: "Cleaning", rating: 4.6, price: 549, time: "1 hour" },
  { name: "Karthik", service: "Painting", rating: 4.8, price: 599, time: "1 hour" },
  { name: "Color Home Services", service: "Painting", rating: 4.9, price: 699, time: "45 min" },
  { name: "Bala Painters", service: "Painting", rating: 4.6, price: 649, time: "1 hour" },
  { name: "Mohan Kumar", service: "Carpenter", rating: 4.8, price: 349, time: "30 min" },
  { name: "Raja Wood Works", service: "Carpenter", rating: 4.7, price: 399, time: "40 min" },
  { name: "Dinesh", service: "Carpenter", rating: 4.9, price: 449, time: "30 min" },
  { name: "Prakash Pest Care", service: "Pest Control", rating: 4.8, price: 599, time: "1 hour" },
  { name: "Safe Home Pest Control", service: "Pest Control", rating: 4.7, price: 699, time: "45 min" },
  { name: "Green Shield Services", service: "Pest Control", rating: 4.9, price: 749, time: "1 hour" },
  { name: "Smart Appliance Care", service: "Appliance Repair", rating: 4.8, price: 399, time: "30 min" },
  { name: "TechFix Services", service: "Appliance Repair", rating: 4.7, price: 449, time: "40 min" },
  { name: "Gokul Electronics", service: "Appliance Repair", rating: 4.9, price: 499, time: "35 min" }
];

async function seedProviders() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    for (const item of providers) {
      const email = item.name.toLowerCase().replace(/[^a-z0-9]/g, "") + "@servicenest.demo";

      let user = await User.findOne({
        $or: [{ name: item.name, role: "provider" }, { email }]
      });

      if (!user) {
        const hashedPassword = await bcrypt.hash("Provider@123", 10);
        user = await User.create({
          name: item.name,
          email,
          password: hashedPassword,
          role: "provider"
        });
      }

      const existingProvider = await Provider.findOne({ user: user._id });

      if (!existingProvider) {
        await Provider.create({
          user: user._id,
          serviceName: item.service,
          description: item.service + " services",
          experience: 3,
          location: "Madurai",
          price: item.price,
          available: true,
          rating: item.rating
        });
      }
    }

    console.log("Provider seeding completed!");
    console.log("24 provider users checked; existing records preserved.");
  } catch (error) {
    console.error("Seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
}

seedProviders();

