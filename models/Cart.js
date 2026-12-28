import mongoose from "mongoose";

const cartSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    items: [
      {
        addon: { type: mongoose.Schema.Types.ObjectId, ref: "Addon", required: true },
        qty: { type: Number, min: 1, default: 1 },
        _id: false,
      },
    ],
  },
  { timestamps: true }
);

export default mongoose.model("Cart", cartSchema);
