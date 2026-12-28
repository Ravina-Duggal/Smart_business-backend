import { Router } from "express";
import { protect } from "../middleware/auth.js";
import { overview, summary } from "../controllers/reportController.js";

const router = Router();
router.use(protect);
router.get("/overview", overview);
router.get("/summary", summary);

export default router;
