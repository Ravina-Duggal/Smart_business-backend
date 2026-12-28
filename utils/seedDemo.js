import Product from "../models/Product.js";
import Customer from "../models/Customer.js";
import Sale from "../models/Sale.js";
import CreditPayment from "../models/CreditPayment.js";

// Complete 24 products matching frontend dashboard catalog
const PRODUCTS = [
  { name: "Basmati Rice 5kg", category: "Grocery", sku: "GRC-1001", unit: "bag", cost: 380, price: 460, stock: 34, lowStockThreshold: 10 },
  { name: "Wheat Atta 10kg", category: "Grocery", sku: "GRC-1002", unit: "bag", cost: 320, price: 390, stock: 8, lowStockThreshold: 10 },
  { name: "Toor Dal 1kg", category: "Grocery", sku: "GRC-1003", unit: "pack", cost: 110, price: 145, stock: 42, lowStockThreshold: 15 },
  { name: "Sunflower Oil 1L", category: "Grocery", sku: "GRC-1004", unit: "btl", cost: 140, price: 175, stock: 25, lowStockThreshold: 12 },
  { name: "Sugar 1kg", category: "Grocery", sku: "GRC-1005", unit: "pack", cost: 40, price: 52, stock: 60, lowStockThreshold: 20 },
  { name: "Tata Salt 1kg", category: "Grocery", sku: "GRC-1006", unit: "pack", cost: 18, price: 24, stock: 70, lowStockThreshold: 20 },
  { name: "Amul Milk 500ml", category: "Dairy", sku: "DRY-2001", unit: "pkt", cost: 24, price: 28, stock: 5, lowStockThreshold: 15 },
  { name: "Amul Butter 500g", category: "Dairy", sku: "DRY-2002", unit: "pack", cost: 230, price: 260, stock: 18, lowStockThreshold: 8 },
  { name: "Paneer 200g", category: "Dairy", sku: "DRY-2003", unit: "pack", cost: 70, price: 90, stock: 14, lowStockThreshold: 10 },
  { name: "Bread", category: "Bakery", sku: "BKY-3001", unit: "pkt", cost: 30, price: 40, stock: 9, lowStockThreshold: 10 },
  { name: "Parle-G Biscuit", category: "Snacks", sku: "SNK-4001", unit: "pack", cost: 8, price: 10, stock: 120, lowStockThreshold: 30 },
  { name: "Lays Chips", category: "Snacks", sku: "SNK-4002", unit: "pack", cost: 16, price: 20, stock: 55, lowStockThreshold: 20 },
  { name: "Maggi Noodles", category: "Snacks", sku: "SNK-4003", unit: "pack", cost: 12, price: 14, stock: 90, lowStockThreshold: 25 },
  { name: "Coca-Cola 750ml", category: "Beverages", sku: "BEV-5001", unit: "btl", cost: 30, price: 40, stock: 40, lowStockThreshold: 15 },
  { name: "Red Label Tea 250g", category: "Beverages", sku: "BEV-5002", unit: "pack", cost: 110, price: 135, stock: 22, lowStockThreshold: 10 },
  { name: "Nescafe Coffee 100g", category: "Beverages", sku: "BEV-5003", unit: "jar", cost: 210, price: 250, stock: 3, lowStockThreshold: 8 },
  { name: "Colgate Toothpaste", category: "Personal Care", sku: "PC-6001", unit: "pack", cost: 55, price: 68, stock: 33, lowStockThreshold: 12 },
  { name: "Dove Soap", category: "Personal Care", sku: "PC-6002", unit: "pcs", cost: 38, price: 48, stock: 48, lowStockThreshold: 15 },
  { name: "Head & Shoulders Shampoo", category: "Personal Care", sku: "PC-6003", unit: "btl", cost: 150, price: 185, stock: 6, lowStockThreshold: 10 },
  { name: "Surf Excel 1kg", category: "Household", sku: "HH-7001", unit: "pack", cost: 120, price: 145, stock: 26, lowStockThreshold: 10 },
  { name: "Harpic 500ml", category: "Household", sku: "HH-7002", unit: "btl", cost: 75, price: 95, stock: 19, lowStockThreshold: 8 },
  { name: "Classmate Notebook", category: "Stationery", sku: "STA-8001", unit: "pcs", cost: 30, price: 40, stock: 65, lowStockThreshold: 20 },
  { name: "Reynolds Pen (pack 5)", category: "Stationery", sku: "STA-8002", unit: "pack", cost: 40, price: 55, stock: 44, lowStockThreshold: 15 },
  { name: "Eggs (tray of 30)", category: "Grocery", sku: "GRC-1007", unit: "tray", cost: 180, price: 210, stock: 4, lowStockThreshold: 6 },
];

// Complete 8 customers matching frontend dashboard data
const CUSTOMERS = [
  { name: "Ramesh Verma", phone: "98100 11221", creditBalance: 850, totalSpent: 18200, loyaltyPoints: 340 },
  { name: "Sunita Kapoor", phone: "98220 44551", creditBalance: 0, totalSpent: 9400, loyaltyPoints: 190 },
  { name: "Aman Traders", phone: "98330 77812", creditBalance: 3200, totalSpent: 54200, loyaltyPoints: 1080 },
  { name: "Priya Nair", phone: "98440 22981", creditBalance: 420, totalSpent: 7300, loyaltyPoints: 146 },
  { name: "Vikram Singh", phone: "98550 33119", creditBalance: 0, totalSpent: 2100, loyaltyPoints: 42 },
  { name: "Fatima Sheikh", phone: "98660 88213", creditBalance: 1150, totalSpent: 15600, loyaltyPoints: 312 },
  { name: "Deepak Joshi", phone: "98770 55672", creditBalance: 0, totalSpent: 4300, loyaltyPoints: 86 },
  { name: "Meena Gupta", phone: "98880 99341", creditBalance: 640, totalSpent: 11200, loyaltyPoints: 224 },
];

const METHODS = ["Cash", "UPI", "Card", "Credit", "UPI", "Cash"];

export async function resetDemoData(owner) {
  await Promise.all([
    Product.deleteMany({ owner }),
    Customer.deleteMany({ owner }),
    Sale.deleteMany({ owner }),
    CreditPayment.deleteMany({ owner }),
  ]);

  const products = await Product.insertMany(PRODUCTS.map((p) => ({ ...p, owner })));
  const customers = await Customer.insertMany(CUSTOMERS.map((c) => ({ ...c, owner })));

  // Generate 14 days of realistic sales
  const sales = [];
  let n = 1;
  for (let d = 13; d >= 0; d--) {
    const perDay = 2 + (d % 3);
    for (let i = 0; i < perDay; i++) {
      const p1 = products[(d * 2 + i) % products.length];
      const p2 = products[(d * 3 + i + 5) % products.length];
      const qty1 = 1 + ((d + i) % 3);
      const qty2 = 1 + (i % 2);
      const subtotal = p1.price * qty1 + p2.price * qty2;

      const createdAt = new Date();
      createdAt.setDate(createdAt.getDate() - d);
      createdAt.setHours(9 + ((i * 4) % 11), 10 * (i + 1), 0, 0);

      const customer = i === 0 ? customers[(d + i) % customers.length] : null;
      const paymentMethod = METHODS[(d + i) % METHODS.length];

      sales.push({
        owner,
        receiptNo: `DEMO-${String(n++).padStart(4, "0")}`,
        items: [
          { product: p1._id, name: p1.name, price: p1.price, cost: p1.cost, qty: qty1 },
          { product: p2._id, name: p2.name, price: p2.price, cost: p2.cost, qty: qty2 },
        ],
        subtotal,
        total: subtotal,
        discount: 0,
        paymentMethod,
        customer: customer?._id ?? null,
        customerName: customer?.name ?? "Walk-in",
        createdAt,
        updatedAt: createdAt,
      });
    }
  }
  await Sale.insertMany(sales);

  // Roll up customer stats
  for (const c of customers) {
    const mine = sales.filter((s) => String(s.customer) === String(c._id));
    const totalSpent = c.totalSpent + mine.reduce((a, s) => a + s.total, 0);
    const orderCount = (c.orderCount || 0) + mine.length;
    await Customer.updateOne(
      { _id: c._id },
      { totalSpent, orderCount, loyaltyPoints: Math.floor(totalSpent / 100) }
    );
  }
}
