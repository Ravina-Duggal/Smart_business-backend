import Product from "../models/Product.js";
import { asyncHandler, HttpError } from "../utils/asyncHandler.js";

const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const FIELDS = ["name", "sku", "category", "price", "cost", "stock", "unit", "lowStockThreshold"];
const pick = (body) => Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

export const listProducts = asyncHandler(async (req, res) => {
  const { q, category, lowStock } = req.query;
  const filter = { owner: req.user._id };
  if (q) filter.name = { $regex: escapeRegex(String(q)), $options: "i" };
  if (category && category !== "All") filter.category = category;
  let products = await Product.find(filter).sort({ name: 1 });
  if (lowStock === "true") products = products.filter((p) => p.isLowStock);
  res.json({ success: true, count: products.length, products });
});

export const getProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne({ _id: req.params.id, owner: req.user._id });
  if (!product) throw new HttpError(404, "Product not found");
  res.json({ success: true, product });
});

export const createProduct = asyncHandler(async (req, res) => {
  const data = pick(req.body);
  if (req.body.minStock !== undefined && data.lowStockThreshold === undefined) {
    data.lowStockThreshold = Number(req.body.minStock);
  }
  const product = await Product.create({ ...data, owner: req.user._id });
  res.status(201).json({ success: true, product });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const data = pick(req.body);
  if (req.body.minStock !== undefined && data.lowStockThreshold === undefined) {
    data.lowStockThreshold = Number(req.body.minStock);
  }
  const product = await Product.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id },
    { $set: data },
    { new: true, runValidators: true }
  );
  if (!product) throw new HttpError(404, "Product not found");
  res.json({ success: true, product });
});

// Quick +/- stepper: body { delta: 1 } or { delta: -1 }. Never lets stock go below 0.
export const adjustStock = asyncHandler(async (req, res) => {
  const delta = Number(req.body.delta);
  const filter = { _id: req.params.id, owner: req.user._id };
  if (delta < 0) filter.stock = { $gte: -delta };
  const product = await Product.findOneAndUpdate(filter, { $inc: { stock: delta } }, { new: true });
  if (!product) {
    const exists = await Product.exists({ _id: req.params.id, owner: req.user._id });
    throw new HttpError(exists ? 409 : 404, exists ? "Stock cannot go below zero" : "Product not found");
  }
  res.json({ success: true, product });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!product) throw new HttpError(404, "Product not found");
  res.json({ success: true, message: "Product deleted" });
});
