import { asyncHandler } from "../utils/asyncHandler.js";
import { resetDemoData } from "../utils/seedDemo.js";

// "↺ Reset demo data" button in the dashboard sidebar
export const resetDemo = asyncHandler(async (req, res) => {
  await resetDemoData(req.user._id);
  res.json({ success: true, message: "Demo data restored" });
});
