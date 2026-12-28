import { Router } from "express";
import { body } from "express-validator";
import validate from "../middleware/validate.js";
import { protect } from "../middleware/auth.js";
import * as c from "../controllers/creditController.js";

const router = Router();
router.use(protect);

router.get("/", c.listCredit);
router.get("/payments", c.listPayments);
router.post(
  "/payments",
  [
    body("customerId").isMongoId().withMessage("Invalid customerId"),
    body("amount").isFloat({ gt: 0 }).withMessage("amount must be greater than 0").toFloat(),
    body("method").optional().isIn(["Cash", "UPI", "Card"]).withMessage("method must be Cash, UPI or Card"),
    body("note").optional().trim().isLength({ max: 200 }),
  ],
  validate,
  c.recordPayment
);

export default router;
