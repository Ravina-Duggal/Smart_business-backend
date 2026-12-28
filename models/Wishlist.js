import mongoose from "mongoose";

const wishlistSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    addons: [{ type: mongoose.Schema.Types.ObjectId, ref: "Addon" }],
  },
  { timestamps: true }
);

export default mongoose.model("Wishlist", wishlistSchema);
