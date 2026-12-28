import mongoose from "mongoose";

const addonSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    category: { type: String, default: "General" },
    price: { type: Number, required: true, min: 0 },
    icon: { type: String, default: "" },
    tag: { type: String, default: "" },
    period: { type: String, default: "/mo" },
    blurb: { type: String, default: "" },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

addonSchema.virtual("id").get(function () {
  return this.slug || this._id.toHexString();
});

export default mongoose.model("Addon", addonSchema);
