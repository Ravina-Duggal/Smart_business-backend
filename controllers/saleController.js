import Product from "../models/Product.js";
import Customer from "../models/Customer.js";
import Sale from "../models/Sale.js";
import { asyncHandler, HttpError } from "../utils/asyncHandler.js";

async function nextReceiptNo(owner) {
  const count = await Sale.countDocuments({ owner });
  return `INV-${String(count + 1).padStart(5, "0")}`;
}

// POST /api/sales  -> completes a POS sale: decrements stock, updates customer/credit, returns the receipt
export const createSale = asyncHandler(async (req, res) => {
  const paymentMethod = req.body.paymentMethod || req.body.payment || "Cash";
  const { customerId, discount = 0 } = req.body;
  const rawItems = req.body.items || [];
  const owner = req.user._id;

  if (paymentMethod === "Credit" && !customerId) throw new HttpError(400, "Select a customer for credit sales");

  let customer = null;
  if (customerId) {
    customer = await Customer.findOne({ _id: customerId, owner });
    if (!customer) throw new HttpError(404, "Customer not found");
  }

  // merge duplicate product lines
  const qtyById = new Map();
  for (const it of rawItems) {
    const pId = String(it.productId || it.id || it.product);
    if (!pId) continue;
    qtyById.set(pId, (qtyById.get(pId) || 0) + Math.max(1, Number(it.qty) || 1));
  }

  if (qtyById.size === 0) throw new HttpError(400, "Sale must have at least one valid item");

  const reserved = [];
  const lines = [];
  try {
    for (const [productId, qty] of qtyById) {
      // atomic: only decrement if enough stock remains
      const product = await Product.findOneAndUpdate(
        { _id: productId, owner, stock: { $gte: qty } },
        { $inc: { stock: -qty } },
        { new: true }
      );
      if (!product) {
        const p = await Product.findOne({ _id: productId, owner });
        throw new HttpError(p ? 409 : 404, p ? `Insufficient stock for "${p.name}" (available: ${p.stock})` : `Product not found: ${productId}`);
      }
      reserved.push({ productId, qty });
      lines.push({
        product: product._id,
        productId: product._id,
        name: product.name,
        price: product.price,
        cost: product.cost,
        qty,
      });
    }

    const subtotal = lines.reduce((a, l) => a + l.price * l.qty, 0);
    if (discount > subtotal) throw new HttpError(400, "Discount cannot exceed the subtotal");
    const total = subtotal - discount;

    if (paymentMethod === "Credit") await Customer.updateOne({ _id: customer._id }, { $inc: { creditBalance: total } });
    if (customer) {
      await Customer.updateOne(
        { _id: customer._id },
        { $inc: { totalSpent: total, orderCount: 1, loyaltyPoints: Math.floor(total / 100) } }
      );
    }

    const sale = await Sale.create({
      owner,
      receiptNo: await nextReceiptNo(owner),
      items: lines, subtotal, discount, total, paymentMethod,
      customer: customer?._id ?? null,
      customerName: customer?.name ?? "Walk-in",
    });
    res.status(201).json({ success: true, sale });
  } catch (err) {
    // best-effort rollback of reserved stock (standalone MongoDB has no multi-doc transactions)
    if (reserved.length) {
      await Product.bulkWrite(
        reserved.map((r) => ({ updateOne: { filter: { _id: r.productId, owner }, update: { $inc: { stock: r.qty } } } }))
      );
    }
    throw err;
  }
});

export const listSales = asyncHandler(async (req, res) => {
  const { from, to, paymentMethod, limit = 50 } = req.query;
  const filter = { owner: req.user._id };
  if (paymentMethod) filter.paymentMethod = paymentMethod;
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(from);
    if (to) filter.createdAt.$lte = new Date(to);
  }
  const sales = await Sale.find(filter).sort({ createdAt: -1 }).limit(Math.min(Number(limit) || 50, 200));
  res.json({ success: true, count: sales.length, sales });
});

export const getSale = asyncHandler(async (req, res) => {
  const sale = await Sale.findOne({ _id: req.params.id, owner: req.user._id });
  if (!sale) throw new HttpError(404, "Sale not found");
  res.json({ success: true, sale });
});
