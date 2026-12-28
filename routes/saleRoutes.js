import { Router } from "express";
import { body, param } from "express-validator";
import validate from "../middleware/validate.js";
import { protect } from "../middleware/auth.js";
import * as c from "../controllers/saleController.js";

const router = Router();
router.use(protect);

router
  .route("/")
  .get(c.listSales)
  .post(
    [
      body("items").isArray({ min: 1 }).withMessage("Add at least one item"),
      body("paymentMethod").optional().isIn(["Cash", "UPI", "Card", "Credit"]).withMessage("paymentMethod must be Cash, UPI, Card or Credit"),
      body("payment").optional().isIn(["Cash", "UPI", "Card", "Credit"]).withMessage("payment must be Cash, UPI, Card or Credit"),
      body("customerId").optional({ values: "falsy" }).isMongoId().withMessage("Invalid customerId"),
      body("discount").optional().isFloat({ min: 0 }).withMessage("discount must be >= 0").toFloat(),
    ],
    validate,
    c.createSale
  );
router.get("/:id", param("id").isMongoId().withMessage("Invalid sale id"), validate, c.getSale);

export default router;
