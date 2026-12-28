import mongoose from "mongoose";

const lineSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    cost: { type: Number, default: 0 },
    qty: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const saleSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    receiptNo: { type: String, required: true },
    items: { type: [lineSchema], validate: (v) => v.length > 0 },
    subtotal: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0 },
    total: { type: Number, required: true, min: 0 },
    paymentMethod: { type: String, enum: ["Cash", "UPI", "Card", "Credit"], required: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", default: null },
    customerName: { type: String, default: "Walk-in" },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

saleSchema.virtual("label").get(function () {
  const d = new Date(this.createdAt);
  const isToday = new Date().toDateString() === d.toDateString();
  const timeStr = d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return `${isToday ? "Today" : d.toLocaleDateString()}, ${timeStr}`;
});

saleSchema.virtual("payment").get(function () {
  return this.paymentMethod;
});

saleSchema.virtual("bucket").get(function () {
  const d = new Date(this.createdAt);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const saleDay = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((today - saleDay) / 86400000);
  if (diffDays === 0) return "today";
  if (diffDays === 1) return "yesterday";
  return "older";
});

saleSchema.index({ owner: 1, createdAt: -1 });
saleSchema.index({ owner: 1, receiptNo: 1 }, { unique: true });

export default mongoose.model("Sale", saleSchema);
