import mongoose from "mongoose";
import {
  LoginDTO,
  RegisterCustomerDTO,
  VerifyOtpDTO,
} from "../../schemas/auth.schemas";
import { UserRepository } from "../../repositories/user/user.repositories";
import { AppError } from "../../utils/error";
import { STATUS_CODE } from "../../utils/constant";
import { emailService } from "../email.service";
import { email } from "zod";
import { generateToken } from "../../token/token.service";
import { ACCOUNT_STATUS } from "../../enums/auth.enum";

const registerUser = async (
  data: RegisterCustomerDTO,
): Promise<{ message: string }> => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    // 1. Check for existing user with better validation
    const existingUser = await UserRepository.findUserByEmailAndContact(
      data.email,
      data.contact,
      session,
    );

    if (existingUser && existingUser.email === data.email) {
      throw new AppError("Email already exists", STATUS_CODE.BAD_REQUEST);
    }
    if (existingUser && existingUser.contact === data.contact) {
      throw new AppError("Contact already exists", STATUS_CODE.BAD_REQUEST);
    }

    // 2. Handle existing verified user
    if (existingUser?.isVerifed) {
      throw new AppError(
        "User already exists and is verified",
        STATUS_CODE.BAD_REQUEST,
      );
    }

    // 3. Handle existing unverified user (resend OTP)
    if (existingUser && !existingUser.isVerifed) {
      // Validate if OTP resend is allowed (add rate limiting if needed)
      const otp = await existingUser.generateOTP();

      if (!otp) {
        throw new AppError(
          "Failed to generate OTP",
          STATUS_CODE.INTERNAL_SERVER_ERROR,
        );
      }

      await existingUser.save({ session });

      // Send email (fire and forget, but track failures if needed)
      await emailService.sendEmail({
        to: existingUser.email,
        subject: "Verify your email",
        template: "otp",
        context: {
          otp: otp,
          name: existingUser.fullName,
        },
      });

      await session.commitTransaction();
      return {
        message: `OTP resent to gmail ${existingUser.email} successfully`,
        // Consider returning userId for tracking
      };
    }

    // 4. Create new user
    const user = await UserRepository.createUser(data, session);

    if (!user) {
      throw new AppError(
        "Failed to create user",
        STATUS_CODE.INTERNAL_SERVER_ERROR,
      );
    }

    const otp = await user.generateOTP();

    if (!otp) {
      throw new AppError(
        "Failed to generate OTP",
        STATUS_CODE.INTERNAL_SERVER_ERROR,
      );
    }

    await user.save({ session });

    await emailService.sendEmail({
      to: user.email,
      subject: "Verify your email",
      template: "otp",
      context: {
        otp: otp,
        name: user.fullName,
      },
    });

    await session.commitTransaction();

    return {
      message: `OTP sent to gmail ${user.email} successfully`,
    };
  } catch (error) {
    // Log the error for debugging
    console.error("Registration error:", error);

    // Rollback transaction
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    // Re-throw the error for the controller to handle
    throw error;
  } finally {
    // Ensure session is always ended
    await session.endSession().catch(console.error);
  }
};
const verifyInputOtp = async (data: VerifyOtpDTO) => {
  const user = await UserRepository.findUserByEmail(data.email);
  if (!user) {
    throw new AppError("User not found", STATUS_CODE.NOT_FOUND);
  }
  //checking the otp Expiration
  if (
    !user.otp ||
    !user.otpExpiry ||
    user.otpExpiry.getTime() < new Date().getTime()
  ) {
    throw new AppError("OTP is expired or invalid", STATUS_CODE.BAD_REQUEST);
  }
  const isValidOtp = user.verifyOTP(data.otp);
  if (!isValidOtp) {
    throw new AppError("Invalid OTP", STATUS_CODE.BAD_REQUEST);
  }
  user.clearOtp();
  const result = await user.save();
  if (!result) {
    throw new AppError(
      "Failed to update user",
      STATUS_CODE.INTERNAL_SERVER_ERROR,
    );
  } else {
    await emailService.sendEmail({
      to: user.email,
      subject: "Account Created successfully",
      template: "verify",
      context: {
        name: user.fullName,
        email: user.email,
      },
    });
    return {
      message: "User verified successfully",
    };
  }
};

const login = async (data: LoginDTO) => {
  const user = await UserRepository.findUserByEmail(data.email);
  if (!user) {
    throw new AppError("User not found. Please Sign Up", STATUS_CODE.NOT_FOUND);
  }
  const isValidPassword = await user.comparePassword(data.password);
  if (!isValidPassword) {
    throw new AppError("Invalid password", STATUS_CODE.UNAUTHORIZED);
  }
  //checking the account status
  if (user.accountStatus !== ACCOUNT_STATUS.ACTIVE) {
    throw new AppError("Account is not active. Please verify your email.", 403);
  }
  const tokenPayload = {
    user: {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.fullName,
    },
  };
  const { accessToken, refreshToken } = generateToken(tokenPayload);
  return {
    accessToken,
    refreshToken,
  };
};

export const authService = { registerUser, verifyInputOtp, login };
