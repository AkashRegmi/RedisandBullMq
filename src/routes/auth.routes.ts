import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";

import { validateRequest } from "../middlewares/validateRequest.middleware";
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  refreshTokenSchema,
  registerCustomerSchema,
  resendOtpSchema,
  updateProfileSchema,
  verifyOtpSchema,
} from "../schemas/auth.schemas";
import { authenticate } from "../middlewares/auth.middleware";
import { multerConfig } from "../configs/multer.config";
import { STATUS_CODE } from "../utils/constant";
import { AppError } from "../utils/error";

const router = Router();

router.post(
  "/auth/register",
  validateRequest(registerCustomerSchema),
  AuthController.register,
);
router.post("/auth/login", validateRequest(loginSchema), AuthController.login);
router.post(
  "/auth/forgot-password",
  validateRequest(forgotPasswordSchema),
  AuthController.forgotPassword,
);
router.post(
  "/auth/changePassword",
  authenticate,
  validateRequest(changePasswordSchema),
  AuthController.changePassword,
);
router.post(
  "/auth/resend-otp",
  validateRequest(resendOtpSchema),
  AuthController.resetUserOtp,
);
router.post(
  "/auth/verify-otp",
  validateRequest(verifyOtpSchema),
  AuthController.verifyUserOtpController,
);
router.put(
  "/auth/update-profile",
  authenticate,
  validateRequest(updateProfileSchema),
  AuthController.updateProfile,
);
router.put(
  "/auth/update-profile-image",
  multerConfig.single("profilePicture"),
  (req, res, next) => {
    if (!req.file as any) {
      throw new AppError(
        "Please upload Profile Picture",
        STATUS_CODE.BAD_REQUEST,
      );
    }
    next();
  },
  authenticate,
  AuthController.updateProfileImage,
);
router.post(
  "/auth/refresh-token",
  validateRequest(refreshTokenSchema),
  AuthController.refreshtoken,
);

export default router;
