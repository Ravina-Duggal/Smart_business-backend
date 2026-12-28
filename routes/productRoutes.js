import { Router } from "express";
import { body, param } from "express-validator";
import validate from "../middleware/validate.js";
import { protect } from "../middleware/auth.js";
import * as c from "../controllers/productController.js";

const router = Router();
router.use(protect);

const id = param("id").isMongoId().withMessage("Invalid product id");
const fields = (required) => {
  const opt = (chain) => (required ? chain : chain.optional());
  return [
    opt(body("name").trim().notEmpty().withMessage("Name is required")),
    opt(body("price").isFloat({ min: 0 }).withMessage("Price must be a number >= 0")).toFloat(),
    opt(body("stock").isInt({ min: 0 }).withMessage("Stock must be an integer >= 0")).toInt(),
    body("cost").optional().isFloat({ min: 0 }).withMessage("Cost must be >= 0").toFloat(),
    body("lowStockThreshold").optional().isInt({ min: 0 }).withMessage("Threshold must be an integer >= 0").toInt(),
    body("minStock").optional().isInt({ min: 0 }).withMessage("Threshold must be an integer >= 0").toInt(),
    body("category").optional().trim(),
    body("sku").optional().trim(),
    body("unit").optional().trim(),
  ];
};

router.route("/").get(c.listProducts).post(fields(true), validate, c.createProduct);
router.patch("/:id/stock", [id, body("delta").isInt().withMessage("delta must be an integer").toInt()], validate, c.adjustStock);
router.route("/:id").get(id, validate, c.getProduct).put([id, ...fields(false)], validate, c.updateProduct).delete(id, validate, c.deleteProduct);

export default router;
