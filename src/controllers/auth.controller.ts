import { Request, Response } from "express";
import mongoose from "mongoose";
import { ACCOUNT_STATUS } from "../enums/auth.enum";
import { UserRole } from "../enums/user.enum";
import { User } from "../models/user.model";
import {
  LoginDTO,
  RegisterCustomerDTO,
  VerifyOtpDTO,
} from "../schemas/auth.schemas";

import { STATUS_CODE } from "../utils/constant";
import { AppError } from "../utils/error";
import { sendResponse } from "../utils/response";
import { authService } from "../services/auth/authServices";
import { validateRequest } from "../middlewares/validateRequest.middleware";
import { emailService } from "../services/email.service";
import jwt from "jsonwebtoken";

export const signupCustomer = async (req: Request, res: Response) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const data: RegisterCustomerDTO = req.body;

    const existingUser = await User.findOne({ email: data.email }).session(
      session,
    );
    if (existingUser) {
      throw new AppError("User already exists", STATUS_CODE.CONFLICT);
    }

    // Create user inside the transaction
    const user = await User.create(
      [
        {
          fullName: data.fullName,
          email: data.email,
          password: data.password,
          role: UserRole.CUSTOMER,
          accountStatus: ACCOUNT_STATUS.INACTIVE,
        },
      ],
      { session },
    );

    const otp = await user[0].generateOTP();
    await emailService.sendEmail({
      to: data.email,
      subject: "Your OTP Code",
      template: "otp",
      context: {
        name: data.fullName,
        otp,
      },
    });

    await session.commitTransaction();
    session.endSession();

    sendResponse({
      res,
      statusCode: STATUS_CODE.CREATED,
      message: "User created",
    });
  } catch (error) {
    throw error;
  }
};
const register = async (req: Request, res: Response) => {
  try {
    const data: RegisterCustomerDTO = req.body;
    const user = await authService.registerUser(data);
    sendResponse({
      res,
      statusCode: STATUS_CODE.CREATED,
      message: user.message,
    });
  } catch (error) {
    throw error;
  }
};
const verifyUserOtpController = async (req: Request, res: Response) => {
  try {
    const data: VerifyOtpDTO = req.body;
    const user = await authService.verifyInputOtp(data);
    sendResponse({
      res,
      statusCode: STATUS_CODE.OK,
      message: user.message,
    });
  } catch (error) {
    throw error;
  }
};

const login = async (req: Request, res: Response) => {
  try {
    const data: LoginDTO = req.body;
    const user = await authService.login(data);
    sendResponse({
      res,
      statusCode: STATUS_CODE.OK,
      message: "Login successful",
      data: {
        accessToken: user.accessToken,
        refreshToken: user.refreshToken,
      },
    });
  } catch (error) {
    throw error;
  }
};
export const loginUser = async (req: Request, res: Response) => {
  try {
    // 1. Validate input
    const data: LoginDTO = req.body;

    // 2. Find user by email
    const user = await User.findOne({ email: data.email });
    if (!user) throw new AppError("Invalid email or password", 401);

    // 3. Check password
    const isPasswordValid = await user.comparePassword(data.password);
    if (!isPasswordValid)
      throw new AppError("Invalid email or password", STATUS_CODE.UNAUTHORIZED);

    // 4. Check account status
    if (user.accountStatus !== ACCOUNT_STATUS.ACTIVE) {
      throw new AppError(
        "Account is not active. Please verify your email.",
        403,
      );
    }

    // 5. Generate tokens
    const payload = { id: user._id, email: user.email, role: user.role };

    const accessToken = jwt.sign(payload, process.env.JWT_SECRET!, {
      expiresIn: process.env.JWT_ACCESS_EXPIRES || "15m",
    });

    const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET!, {
      expiresIn: process.env.JWT_REFRESH_EXPIRES || "7d",
    });

    // 6. Optional: Save refresh token in DB (for logout / token rotation)
    user.refreshToken = refreshToken;
    await user.save();

    // 7. Send response
    sendResponse({
      res,
      statusCode: STATUS_CODE.OK,
      message: "Login successful",
      data: {
        accessToken,
        refreshToken,
        user: {
          id: user._id,
          fullName: user.fullName,
          email: user.email,
          role: user.role,
        },
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: (error as Error).message,
    });
  }
};
export const AuthController = {
  signupCustomer,
  register,
  loginUser,
  verifyUserOtpController,
  login
};
