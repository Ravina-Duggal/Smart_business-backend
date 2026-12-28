import "dotenv/config";
import mongoose from "mongoose";
import app from "./app.js";
import connectDB from "./config/db.js";

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 16) {
  console.error("JWT_SECRET is missing or too short. Set a long random value in .env");
  process.exit(1);
}

const PORT = process.env.PORT || 5000;

try {
  await connectDB();
  const server = app.listen(PORT, () => console.log(`API running on http://localhost:${PORT}`));
  const shutdown = async () => { server.close(); await mongoose.disconnect(); process.exit(0); };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
} catch (err) {
  console.error("Failed to start:", err.message);
  process.exit(1);
}
