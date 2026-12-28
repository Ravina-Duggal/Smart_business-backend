import Customer from "../models/Customer.js";
import CreditPayment from "../models/CreditPayment.js";
import { asyncHandler, HttpError } from "../utils/asyncHandler.js";

export const listCredit = asyncHandler(async (req, res) => {
  const customers = await Customer.find({ owner: req.user._id, creditBalance: { $gt: 0 } }).sort({ creditBalance: -1 });
  const totalOutstanding = customers.reduce((a, c) => a + c.creditBalance, 0);
  res.json({ success: true, totalOutstanding, count: customers.length, customers });
});

// Partial or full payment against a customer's udhar balance
export const recordPayment = asyncHandler(async (req, res) => {
  const { customerId, amount, method, note } = req.body;
  const owner = req.user._id;
  const customer = await Customer.findOneAndUpdate(
    { _id: customerId, owner, creditBalance: { $gte: amount } },
    { $inc: { creditBalance: -amount } },
    { new: true }
  );
  if (!customer) {
    const c = await Customer.findOne({ _id: customerId, owner });
    if (!c) throw new HttpError(404, "Customer not found");
    throw new HttpError(400, `Payment exceeds outstanding balance (₹${c.creditBalance})`);
  }
  const payment = await CreditPayment.create({ owner, customer: customer._id, amount, method, note });
  res.status(201).json({ success: true, payment, customer });
});

export const listPayments = asyncHandler(async (req, res) => {
  const filter = { owner: req.user._id };
  if (req.query.customerId) filter.customer = req.query.customerId;
  const payments = await CreditPayment.find(filter).populate("customer", "name").sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, count: payments.length, payments });
});
