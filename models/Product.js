import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    sku: { type: String, trim: true, default: "" },
    category: { type: String, trim: true, default: "General" },
    price: { type: Number, required: true, min: 0 },
    cost: { type: Number, min: 0, default: 0 },
    stock: { type: Number, required: true, min: 0, default: 0 },
    unit: { type: String, trim: true, default: "pc" },
    lowStockThreshold: { type: Number, min: 0, default: 10 },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

productSchema.virtual("isLowStock").get(function () {
  return this.stock <= this.lowStockThreshold;
});

productSchema.virtual("minStock").get(function () {
  return this.lowStockThreshold;
});
productSchema.index({ owner: 1, name: 1 });

export default mongoose.model("Product", productSchema);
