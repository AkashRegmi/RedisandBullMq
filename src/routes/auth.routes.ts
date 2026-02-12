import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";

import { validateRequest } from "../middlewares/validateRequest.middleware";
import { loginSchema, registerCustomerSchema } from "../schemas/auth.schemas";

const router = Router();

router.post(
  "/auth/customer/register",
  validateRequest(registerCustomerSchema),
  AuthController.register,
);
router.post(
  "/auth/login",
  validateRequest(loginSchema),
  AuthController.login,
);

export default router;
