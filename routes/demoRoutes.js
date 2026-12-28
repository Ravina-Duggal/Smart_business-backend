import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { resetDemo } from "../controllers/demoController.js";

const router = Router();
router.post("/reset", protect, resetDemo);

export default router;
