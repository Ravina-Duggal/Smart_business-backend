import Addon from "../models/Addon.js";
import Cart from "../models/Cart.js";
import Wishlist from "../models/Wishlist.js";
import MarketOrder from "../models/MarketOrder.js";
import { asyncHandler, HttpError } from "../utils/asyncHandler.js";

const loadCart = async (owner) => {
  const cart = (await Cart.findOne({ owner }).populate("items.addon")) || { items: [] };
  const items = cart.items
    .filter((i) => i.addon)
    .map((i) => ({
      id: i.addon.slug || i.addon._id,
      addon: i.addon,
      qty: i.qty,
    }));
  return { items, total: items.reduce((a, i) => a + i.addon.price * i.qty, 0) };
};

// ---- catalogue (public) ----
export const listAddons = asyncHandler(async (req, res) => {
  const filter = req.query.category ? { category: req.query.category } : {};
  const addons = await Addon.find(filter).sort({ name: 1 });
  res.json({ success: true, count: addons.length, addons });
});

export const getAddon = asyncHandler(async (req, res) => {
  const addon = await Addon.findOne({
    $or: [
      { slug: req.params.idOrSlug },
      ...(/^[0-9a-f]{24}$/i.test(req.params.idOrSlug) ? [{ _id: req.params.idOrSlug }] : [])
    ]
  });
  if (!addon) throw new HttpError(404, "Add-on not found");
  res.json({ success: true, addon });
});

// ---- cart ----
export const getCart = asyncHandler(async (req, res) => res.json({ success: true, ...(await loadCart(req.user._id)) }));

export const addToCart = asyncHandler(async (req, res) => {
  const { addonId, qty = 1 } = req.body;
  const addon = await Addon.findOne({
    $or: [
      { slug: addonId },
      ...(/^[0-9a-f]{24}$/i.test(addonId) ? [{ _id: addonId }] : [])
    ]
  });
  if (!addon) throw new HttpError(404, "Add-on not found");
  const cart = (await Cart.findOne({ owner: req.user._id })) || new Cart({ owner: req.user._id, items: [] });
  const line = cart.items.find((i) => String(i.addon) === String(addon._id));
  if (line) line.qty += qty; else cart.items.push({ addon: addon._id, qty });
  await cart.save();
  res.status(201).json({ success: true, ...(await loadCart(req.user._id)) });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const addon = await Addon.findOne({
    $or: [
      { slug: req.params.addonId },
      ...(/^[0-9a-f]{24}$/i.test(req.params.addonId) ? [{ _id: req.params.addonId }] : [])
    ]
  });
  if (!addon) throw new HttpError(404, "Add-on not found");
  const cart = await Cart.findOne({ owner: req.user._id });
  const line = cart?.items.find((i) => String(i.addon) === String(addon._id));
  if (!line) throw new HttpError(404, "Item not in cart");
  line.qty = req.body.qty;
  await cart.save();
  res.json({ success: true, ...(await loadCart(req.user._id)) });
});

export const removeFromCart = asyncHandler(async (req, res) => {
  const addon = await Addon.findOne({
    $or: [
      { slug: req.params.addonId },
      ...(/^[0-9a-f]{24}$/i.test(req.params.addonId) ? [{ _id: req.params.addonId }] : [])
    ]
  });
  if (addon) {
    await Cart.updateOne({ owner: req.user._id }, { $pull: { items: { addon: addon._id } } });
  }
  res.json({ success: true, ...(await loadCart(req.user._id)) });
});

export const clearCart = asyncHandler(async (req, res) => {
  await Cart.updateOne({ owner: req.user._id }, { $set: { items: [] } });
  res.json({ success: true, items: [], total: 0 });
});

// ---- wishlist ----
const loadWishlist = async (owner) => ((await Wishlist.findOne({ owner }).populate("addons")) || { addons: [] }).addons;

export const getWishlist = asyncHandler(async (req, res) => res.json({ success: true, addons: await loadWishlist(req.user._id) }));

export const addToWishlist = asyncHandler(async (req, res) => {
  const addon = await Addon.findOne({
    $or: [
      { slug: req.body.addonId },
      ...(/^[0-9a-f]{24}$/i.test(req.body.addonId) ? [{ _id: req.body.addonId }] : [])
    ]
  });
  if (!addon) throw new HttpError(404, "Add-on not found");
  await Wishlist.updateOne({ owner: req.user._id }, { $addToSet: { addons: addon._id } }, { upsert: true });
  res.status(201).json({ success: true, addons: await loadWishlist(req.user._id) });
});

export const removeFromWishlist = asyncHandler(async (req, res) => {
  const addon = await Addon.findOne({
    $or: [
      { slug: req.params.addonId },
      ...(/^[0-9a-f]{24}$/i.test(req.params.addonId) ? [{ _id: req.params.addonId }] : [])
    ]
  });
  if (addon) {
    await Wishlist.updateOne({ owner: req.user._id }, { $pull: { addons: addon._id } });
  }
  res.json({ success: true, addons: await loadWishlist(req.user._id) });
});

// ---- demo checkout (no real payment) ----
export const checkout = asyncHandler(async (req, res) => {
  const { items, total } = await loadCart(req.user._id);
  if (!items.length) throw new HttpError(400, "Cart is empty");
  const order = await MarketOrder.create({
    owner: req.user._id,
    items: items.map((i) => ({ addon: i.addon._id, name: i.addon.name, price: i.addon.price, qty: i.qty })),
    total,
  });
  await Cart.updateOne({ owner: req.user._id }, { $set: { items: [] } });
  res.status(201).json({ success: true, order });
});

export const listOrders = asyncHandler(async (req, res) => {
  const orders = await MarketOrder.find({ owner: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, count: orders.length, orders });
});
