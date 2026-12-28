import mongoose from "mongoose";

const marketOrderSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    items: [
      {
        addon: { type: mongoose.Schema.Types.ObjectId, ref: "Addon" },
        name: String,
        price: Number,
        qty: Number,
        _id: false,
      },
    ],
    total: { type: Number, required: true, min: 0 },
    status: { type: String, enum: ["paid-demo"], default: "paid-demo" }, // demo checkout, no real payment
  },
  { timestamps: true }
);

export default mongoose.model("MarketOrder", marketOrderSchema);
