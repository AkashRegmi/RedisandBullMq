import bcrypt from 'bcryptjs'
import { model, Schema } from 'mongoose'
import { ACCOUNT_STATUS } from '../enums/auth.enum'
import { UserRole } from '../enums/user.enum'
import { IUser } from '../interfaces/user.interface'

const userSchema = new Schema<IUser>(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, select: false },
    role: { type: Number, enum: UserRole, required: true },
    contact: { type: String, required: true },
    address: { type: String, required: true },
    isVerifed: { type: Boolean, default: false },
    accountStatus: { type: Number, enum: ACCOUNT_STATUS, required: true },
    otp: { type: String, select: false },
    otpExpiry: { type: Date, select: false },
    lastLogin: { type: Date, select: false },
  },
  {
    timestamps: true,
  },
)


export const User = model<IUser>('User', userSchema)
