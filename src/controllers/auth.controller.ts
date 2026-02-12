import { Request, Response } from "express";
import mongoose from "mongoose";
import { ACCOUNT_STATUS } from "../enums/auth.enum";
import { UserRole } from "../enums/user.enum";
import { User } from "../models/user.model";
import {
  ChangePasswordDTO,
  ForgotPasswordDTO,
  LoginDTO,
  RefreshTokenDTO,
  RegisterCustomerDTO,
  ResendOtpDTO,
  UpdateProfileDTO,
  VerifyOtpDTO,
} from "../schemas/auth.schemas";

import { STATUS_CODE } from "../utils/constant";
import { AppError } from "../utils/error";
import { sendResponse } from "../utils/response";
import { authService } from "../services/auth/authServices";
import { validateRequest } from "../middlewares/validateRequest.middleware";
import { emailService } from "../services/email.service";
import jwt from "jsonwebtoken";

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
const forgotPassword = async (req: Request, res: Response) => {
  try {
    const data: ForgotPasswordDTO = req.body;
    const user = await authService.forgotPassword(data);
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
//thisis for changing the password
const changePassword = async (req: Request, res: Response) => {
  try {
    const data: ChangePasswordDTO = req.body;
    const user = (req as any).user.email;
    console.log(user);

    await authService.changePassword(user, data);
    sendResponse({
      res,
      statusCode: STATUS_CODE.OK,
      message: "Password changed successfully",
    });
  } catch (error) {
    throw error;
  }
};
//this is for thr reset of otp
const resetUserOtp = async (req: Request, res: Response) => {
  try {
    const user = req.body.email;
    const otp = await authService.resetUserOtp(user);
    sendResponse({
      res,
      statusCode: STATUS_CODE.OK,
      message: otp.message,
    });
  } catch (error) {
    throw error;
  }
};
//this is for updating the profile
const updateProfile = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user.email;
    const data: UpdateProfileDTO = req.body;
    const result = await authService.updateProfile(user, data);
    sendResponse({
      res,
      statusCode: STATUS_CODE.OK,
      message: result.message,
    });
  } catch (error) {
    throw error;
  }
};

const updateProfileImage = async (req: Request, res: Response) => {
  try {
    const user = (req as any).user.email;
    const file = req.file;
    if (!file) {
      throw new AppError("File not found", STATUS_CODE.BAD_REQUEST);
    }
    const result = await authService.updateProfileImage(user, file);
    sendResponse({
      res,
      statusCode: STATUS_CODE.OK,
      message: result.message,
    });
  } catch (error) {
    throw error;
  }
};
const refreshtoken = async (req: Request, res: Response) => {
  try {
    const data: RefreshTokenDTO = req.body;
    const token = await authService.refreshUserToken(data);
    sendResponse({
      res,
      statusCode: STATUS_CODE.OK,
      message: token.message,
      data: {
        accessToken: token.accessToken,
        refreshToken: token.refreshToken,
      },
    });
  } catch (error) {
    throw error;
  }
};
export const AuthController = {
  register,
  resetUserOtp,
  verifyUserOtpController,
  login,
  forgotPassword,
  changePassword,
  updateProfile,
  updateProfileImage,
  refreshtoken,
};
