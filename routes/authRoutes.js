import { Router } from "express";
import { body } from "express-validator";
import validate from "../middleware/validate.js";
import { protect } from "../middleware/auth.js";
import { register, login, me } from "../controllers/authController.js";

const router = Router();

router.post(
  "/register",
  [
    body("name").trim().notEmpty().withMessage("Name is required").isLength({ max: 80 }),
    body("email").trim().isEmail().withMessage("Valid email is required").normalizeEmail(),
    body("password")
      .isLength({ min: 8 }).withMessage("Password must be at least 8 characters")
      .matches(/[A-Za-z]/).withMessage("Password must contain a letter")
      .matches(/\d/).withMessage("Password must contain a number"),
    body("businessName").optional().trim().isLength({ max: 120 }),
    body("businessType").optional().trim().isLength({ max: 60 }),
  ],
  validate,
  register
);
router.post(
  "/login",
  [body("email").trim().isEmail().withMessage("Valid email is required").normalizeEmail(), body("password").notEmpty().withMessage("Password is required")],
  validate,
  login
);
router.get("/me", protect, me);

export default router;
