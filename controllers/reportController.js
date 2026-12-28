import Product from "../models/Product.js";
import Customer from "../models/Customer.js";
import Sale from "../models/Sale.js";
import { asyncHandler } from "../utils/asyncHandler.js";

const startOfDay = (d) => { const x = new Date(d); x.setHours(0, 0, 0, 0); return x; };
const dayKey = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
};

async function dailyTrend(owner, days) {
  const since = startOfDay(new Date(Date.now() - (days - 1) * 86400000));
  const sales = await Sale.find({ owner, createdAt: { $gte: since } }, "total createdAt");
  const map = new Map();
  for (const s of sales) map.set(dayKey(s.createdAt), (map.get(dayKey(s.createdAt)) || 0) + s.total);
  const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  return Array.from({ length: days }, (_, i) => {
    const d = new Date(since); d.setDate(since.getDate() + i);
    const key = dayKey(d);
    const rev = map.get(key) || 0;
    const isToday = i === days - 1;
    return {
      date: key,
      label: isToday ? "Today" : dayNames[d.getDay()],
      total: rev,
      revenue: rev,
      highlight: isToday,
    };
  });
}

// Overview cards + 14-day trend + AI health score
export const overview = asyncHandler(async (req, res) => {
  const owner = req.user._id;
  const today = startOfDay(new Date());
  const [todaySales, products, creditCustomers, trend, last30] = await Promise.all([
    Sale.find({ owner, createdAt: { $gte: today } }, "total"),
    Product.find({ owner }),
    Customer.find({ owner, creditBalance: { $gt: 0 } }, "creditBalance"),
    dailyTrend(owner, 14),
    Sale.aggregate([
      { $match: { owner, createdAt: { $gte: new Date(Date.now() - 30 * 86400000) } } },
      { $group: { _id: null, revenue: { $sum: "$total" } } },
    ]),
  ]);

  const todayRevenue = todaySales.reduce((a, s) => a + s.total, 0);
  const outstandingCredit = creditCustomers.reduce((a, c) => a + c.creditBalance, 0);
  const lowStock = products.filter((p) => p.isLowStock);
  const revenue30 = last30[0]?.revenue || 0;

  // Health score (0-100): penalise low stock share and credit exposure relative to 30-day revenue
  const lowRatio = products.length ? lowStock.length / products.length : 0;
  const creditRatio = revenue30 ? Math.min(outstandingCredit / revenue30, 1) : outstandingCredit ? 1 : 0;
  const healthScore = Math.max(0, Math.round(100 - lowRatio * 40 - creditRatio * 30));

  res.json({
    success: true,
    todaySales: { revenue: todayRevenue, count: todaySales.length },
    outstandingCredit,
    lowStock: { count: lowStock.length, items: lowStock.map((p) => ({ id: p._id, name: p.name, stock: p.stock, threshold: p.lowStockThreshold })) },
    trend,
    healthScore,
  });
});

// Reports page: trend, top sellers, payment mix
export const summary = asyncHandler(async (req, res) => {
  const owner = req.user._id;
  const days = Math.min(Math.max(Number(req.query.days) || 14, 1), 90);
  const since = startOfDay(new Date(Date.now() - (days - 1) * 86400000));

  const [trend, topProducts, paymentMix, totals] = await Promise.all([
    dailyTrend(owner, days),
    Sale.aggregate([
      { $match: { owner, createdAt: { $gte: since } } },
      { $unwind: "$items" },
      { $group: { _id: "$items.name", unitsSold: { $sum: "$items.qty" }, revenue: { $sum: { $multiply: ["$items.price", "$items.qty"] } } } },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
      { $project: { _id: 0, name: "$_id", unitsSold: 1, revenue: 1 } },
    ]),
    Sale.aggregate([
      { $match: { owner, createdAt: { $gte: since } } },
      { $group: { _id: "$paymentMethod", total: { $sum: "$total" }, count: { $sum: 1 } } },
      { $project: { _id: 0, method: "$_id", total: 1, count: 1 } },
    ]),
    Sale.aggregate([
      { $match: { owner, createdAt: { $gte: since } } },
      { $group: { _id: null, revenue: { $sum: "$total" }, orders: { $sum: 1 } } },
    ]),
  ]);

  const topProductsFormatted = (topProducts || []).map((p) => ({
    label: p.name,
    name: p.name,
    value: p.revenue,
    revenue: p.revenue,
    unitsSold: p.unitsSold,
    display: `₹${Math.round(p.revenue).toLocaleString("en-IN")}`,
  }));

  const paymentMixMap = { Cash: 0, UPI: 0, Card: 0, Credit: 0 };
  for (const p of paymentMix || []) {
    if (p.method && paymentMixMap[p.method] !== undefined) {
      paymentMixMap[p.method] = p.total;
    }
  }

  res.json({
    success: true,
    days,
    totals: { revenue: totals[0]?.revenue || 0, orders: totals[0]?.orders || 0 },
    trend,
    topProducts: topProductsFormatted,
    paymentMix: paymentMixMap,
    paymentMixList: paymentMix,
  });
});
