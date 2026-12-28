import express from "express";
import cors from "cors";
import morgan from "morgan";
import authRoutes from "./routes/authRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import customerRoutes from "./routes/customerRoutes.js";
import saleRoutes from "./routes/saleRoutes.js";
import creditRoutes from "./routes/creditRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import marketplaceRoutes from "./routes/marketplaceRoutes.js";
import demoRoutes from "./routes/demoRoutes.js";
import { notFound, errorHandler } from "./middleware/error.js";

const app = express();

const defaultOrigins = [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:5174",
  "http://127.0.0.1:5174",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
];
const configured = (process.env.CLIENT_URL || "").split(",").map((s) => s.trim()).filter(Boolean);
const allowed = [...new Set([...defaultOrigins, ...configured])];

app.use(
  cors({
    origin: (origin, cb) => {
      if (
        !origin ||
        allowed.includes(origin) ||
        /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)
      ) {
        cb(null, true);
      } else {
        cb(new Error(`CORS: origin ${origin} not allowed`));
      }
    },
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));
if (process.env.NODE_ENV !== "test") app.use(morgan("dev"));

app.get("/api/health", (_req, res) => res.json({ success: true, status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/customers", customerRoutes);
app.use("/api/sales", saleRoutes);
app.use("/api/credit", creditRoutes);
app.use("/api/reports", reportRoutes);
app.use("/api/marketplace", marketplaceRoutes);
app.use("/api/demo", demoRoutes);

app.use(notFound);
app.use(errorHandler);

export default app;
