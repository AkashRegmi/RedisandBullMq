import e from "cors";
import z, { email } from "zod";

export const registerCustomerSchema = {
  body: z.object({
    fullName: z.string("Full name is required").min(2, "Full name is required"),

    email: z.string("Email is required").email("Invalid email address"),

    password: z
      .string("Password is required")
      .min(8, "Password must be at least 8 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
      ),

    contact: z
      .string("Contact number is required")
      .regex(/^\d{10}$/, "Contact number must be 10 digits"),
  }),
};

export const verifyOtpSchema = z.object({
  email: z.string("Email is required").email("Invalid email address"),
  otp: z
    .string("OTP is required")
    .regex(/^[0-9]{4}$/, "OTP must be a 4-digit number"),
});

export const loginSchema = {
  body: z.object({
    email: z.string("Email is required").email("Invalid email address"),
    password: z
      .string("Password is required")
      .min(8, "Password must be at least 8 characters")
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/,
        "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character",
      ),
  }),
};

export type RegisterCustomerDTO = z.infer<typeof registerCustomerSchema.body>;
export type LoginDTO = z.infer<typeof loginSchema>;
export type VerifyOtpDTO = z.infer<typeof verifyOtpSchema>;
