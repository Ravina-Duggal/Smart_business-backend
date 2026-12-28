import mongoose from "mongoose";

const creditPaymentSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    customer: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true, index: true },
    amount: { type: Number, required: true, min: 0.01 },
    method: { type: String, enum: ["Cash", "UPI", "Card"], default: "Cash" },
    note: { type: String, trim: true, maxlength: 200, default: "" },
  },
  { timestamps: true }
);

export default mongoose.model("CreditPayment", creditPaymentSchema);
