import { Router } from "express";
import { body, param } from "express-validator";
import validate from "../middleware/validate.js";
import { protect } from "../middleware/auth.js";
import * as c from "../controllers/customerController.js";

const router = Router();
router.use(protect);

const id = param("id").isMongoId().withMessage("Invalid customer id");
const fields = (required) => [
  required ? body("name").trim().notEmpty().withMessage("Name is required") : body("name").optional().trim().notEmpty(),
  body("phone").optional().trim().matches(/^[0-9+\-\s]{7,15}$/).withMessage("Invalid phone number"),
  body("email").optional({ values: "falsy" }).trim().isEmail().withMessage("Invalid email"),
  body("address").optional().trim(),
];

router.route("/").get(c.listCustomers).post(fields(true), validate, c.createCustomer);
router.route("/:id").get(id, validate, c.getCustomer).put([id, ...fields(false)], validate, c.updateCustomer).delete(id, validate, c.deleteCustomer);

export default router;
