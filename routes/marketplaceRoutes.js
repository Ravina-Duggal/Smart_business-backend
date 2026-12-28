import { Router } from "express";
import { body, param } from "express-validator";
import validate from "../middleware/validate.js";
import { protect } from "../middleware/auth.js";
import * as c from "../controllers/marketplaceController.js";

const router = Router();
const addonId = param("addonId").trim().notEmpty().withMessage("Addon identifier is required");

// public catalogue
router.get("/addons", c.listAddons);
router.get("/addons/:idOrSlug", c.getAddon);

// cart
router.get("/cart", protect, c.getCart);
router.post("/cart", protect, [body("addonId").trim().notEmpty().withMessage("Addon identifier is required"), body("qty").optional().isInt({ min: 1, max: 99 }).toInt()], validate, c.addToCart);
router.put("/cart/:addonId", protect, [addonId, body("qty").isInt({ min: 1, max: 99 }).withMessage("qty must be 1-99").toInt()], validate, c.updateCartItem);
router.delete("/cart/:addonId", protect, addonId, validate, c.removeFromCart);
router.delete("/cart", protect, c.clearCart);

// wishlist
router.get("/wishlist", protect, c.getWishlist);
router.post("/wishlist", protect, body("addonId").trim().notEmpty().withMessage("Addon identifier is required"), validate, c.addToWishlist);
router.delete("/wishlist/:addonId", protect, addonId, validate, c.removeFromWishlist);

// demo checkout
router.post("/checkout", protect, c.checkout);
router.get("/orders", protect, c.listOrders);

export default router;
