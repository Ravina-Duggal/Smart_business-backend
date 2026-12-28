import Customer from "../models/Customer.js";
import Sale from "../models/Sale.js";
import CreditPayment from "../models/CreditPayment.js";
import { asyncHandler, HttpError } from "../utils/asyncHandler.js";

const FIELDS = ["name", "phone", "email", "address"];
const pick = (body) => Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

export const listCustomers = asyncHandler(async (req, res) => {
  const filter = { owner: req.user._id };
  if (req.query.q) filter.name = { $regex: String(req.query.q).replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
  const customers = await Customer.find(filter).sort({ name: 1 });
  res.json({ success: true, count: customers.length, customers });
});

export const getCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findOne({ _id: req.params.id, owner: req.user._id });
  if (!customer) throw new HttpError(404, "Customer not found");
  const [sales, payments] = await Promise.all([
    Sale.find({ owner: req.user._id, customer: customer._id }).sort({ createdAt: -1 }).limit(50),
    CreditPayment.find({ owner: req.user._id, customer: customer._id }).sort({ createdAt: -1 }).limit(50),
  ]);
  res.json({ success: true, customer, sales, payments });
});

export const createCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.create({ ...pick(req.body), owner: req.user._id });
  res.status(201).json({ success: true, customer });
});

export const updateCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id },
    { $set: pick(req.body) },
    { new: true, runValidators: true }
  );
  if (!customer) throw new HttpError(404, "Customer not found");
  res.json({ success: true, customer });
});

export const deleteCustomer = asyncHandler(async (req, res) => {
  const customer = await Customer.findOne({ _id: req.params.id, owner: req.user._id });
  if (!customer) throw new HttpError(404, "Customer not found");
  if (customer.creditBalance > 0) throw new HttpError(409, "Customer has outstanding credit; clear it before deleting");
  await customer.deleteOne();
  res.json({ success: true, message: "Customer deleted" });
});
