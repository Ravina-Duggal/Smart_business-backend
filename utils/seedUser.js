// Usage: node utils/seedUser.js
import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/User.js";
import { resetDemoData } from "./seedDemo.js";

await connectDB();

const email = "demo@shop.com";
const password = "Password123";
let user = await User.findOne({ email });

if (!user) {
  user = await User.create({
    name: "Ramesh Sharma",
    email,
    password,
    businessName: "Sharma General Store",
    businessType: "Grocery Stores",
  });
  console.log("Created demo user:", email);
} else {
  user.name = "Ramesh Sharma";
  user.businessName = "Sharma General Store";
  user.businessType = "Grocery Stores";
  user.password = password; // will be hashed by pre-save hook
  await user.save();
  console.log("Updated demo user:", email);
}

await resetDemoData(user._id);
console.log("Seeded full demo dashboard data for:", email);
await mongoose.disconnect();
