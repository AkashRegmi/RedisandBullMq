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
  "/auth/customer/login",
  validateRequest(loginSchema),
  AuthController.loginUser,
);

export default router;
