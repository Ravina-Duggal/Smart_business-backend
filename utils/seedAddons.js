// Usage: npm run seed:addons
import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Addon from "../models/Addon.js";

const ADDONS = [
  {
    slug: "voice-pack",
    name: "AI Voice Assistant Pack",
    tag: "AI",
    category: "AI",
    price: 499,
    period: "/mo",
    blurb: "Hands-free voice commands at the counter — check stock, cancel invoices, pull today's numbers, all by asking.",
    description: "Hands-free voice commands at the counter — check stock, cancel invoices, pull today's numbers, all by asking.",
  },
  {
    slug: "store-license",
    name: "Extra Store License",
    tag: "Multi-store",
    category: "Multi-store",
    price: 999,
    period: "/mo",
    blurb: "Add another branch to your dashboard with its own inventory, sales and staff.",
    description: "Add another branch to your dashboard with its own inventory, sales and staff.",
  },
  {
    slug: "marketing-pro",
    name: "Marketing Attribution Pro",
    tag: "Marketing",
    category: "Marketing",
    price: 349,
    period: "/mo",
    blurb: "Deeper Reel, post and WhatsApp broadcast tracking, down to cost-per-lead by campaign.",
    description: "Deeper Reel, post and WhatsApp broadcast tracking, down to cost-per-lead by campaign.",
  },
  {
    slug: "whatsapp-priority",
    name: "Priority WhatsApp Reminders",
    tag: "Credit",
    category: "Credit",
    price: 199,
    period: "/mo",
    blurb: "Higher sending limits for automatic udhar due-date reminders, so fewer slip through.",
    description: "Higher sending limits for automatic udhar due-date reminders, so fewer slip through.",
  },
  {
    slug: "barcode-bundle",
    name: "Barcode Printer Bundle",
    tag: "Hardware",
    category: "Hardware",
    price: 1499,
    period: "one-time",
    blurb: "A thermal label printer plus five rolls, paired to your product barcodes out of the box.",
    description: "A thermal label printer plus five rolls, paired to your product barcodes out of the box.",
  },
  {
    slug: "review-booster",
    name: "Review Rewards Booster",
    tag: "Reviews",
    category: "Reviews",
    price: 249,
    period: "/mo",
    blurb: "Higher loyalty-point payouts on verified Google reviews, to get more customers posting.",
    description: "Higher loyalty-point payouts on verified Google reviews, to get more customers posting.",
  },
  {
    slug: "reports-export",
    name: "Advanced Reports Export",
    tag: "Reports",
    category: "Reports",
    price: 149,
    period: "/mo",
    blurb: "Scheduled PDF and Excel reports delivered to your inbox every morning.",
    description: "Scheduled PDF and Excel reports delivered to your inbox every morning.",
  },
  {
    slug: "employee-seats",
    name: "Employee Seats (x5)",
    tag: "Team",
    category: "Team",
    price: 599,
    period: "/mo",
    blurb: "Add five more staff accounts with their own roles, permissions and commission tracking.",
    description: "Add five more staff accounts with their own roles, permissions and commission tracking.",
  },
];

await connectDB();
await Addon.deleteMany({ slug: { $nin: ADDONS.map((a) => a.slug) } });
for (const a of ADDONS) {
  await Addon.updateOne({ slug: a.slug }, a, { upsert: true });
}
console.log(`Successfully seeded ${ADDONS.length} add-ons into MongoDB.`);
await mongoose.disconnect();
