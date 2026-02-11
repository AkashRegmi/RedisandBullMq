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
import { emailService } from "../services/email.service";
import { NotificationService } from '../services/notification.service'
import { INotification } from '../interfaces/notification.interface'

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


    await NotificationService.sendNotification({
      eventName: 'new_user',
      message: 'New user registered',
      recipient: user[0]._id.toString(),
      recipientRole: user[0].role,
      sourceId: user[0]._id.toString(),
    } as INotification)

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

export const AuthController = {
  signupCustomer,
  register,
  login,
  verifyUserOtpController,
  login
};
