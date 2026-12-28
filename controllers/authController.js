import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { asyncHandler, HttpError } from "../utils/asyncHandler.js";
import { resetDemoData } from "../utils/seedDemo.js";

const sign = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || "7d" });
const publicUser = (u) => ({ id: u._id, name: u.name, email: u.email, businessName: u.businessName, businessType: u.businessType });

export const register = asyncHandler(async (req, res) => {
  const { name, email, password, businessName, businessType } = req.body;
  if (await User.findOne({ email })) throw new HttpError(409, "An account with this email already exists");
  const user = await User.create({ name, email, password, businessName, businessType });
  if (process.env.SEED_DEMO_ON_REGISTER === "true") await resetDemoData(user._id);
  res.status(201).json({ success: true, token: sign(user._id), user: publicUser(user) });
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email }).select("+password");
  if (!user || !(await user.matchPassword(password))) throw new HttpError(401, "Invalid email or password");
  res.json({ success: true, token: sign(user._id), user: publicUser(user) });
});

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: publicUser(req.user) });
});
