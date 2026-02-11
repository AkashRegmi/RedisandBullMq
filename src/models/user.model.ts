import bcrypt from 'bcryptjs'
import crypto from 'crypto'
import { model, Schema } from 'mongoose'
import { ACCOUNT_STATUS } from '../enums/auth.enum'
import { UserRole } from '../enums/user.enum'
import { IUserDocument } from '../interfaces/user.interface'
import { OTP_EXPIRY_TIME } from '../utils/constant'

const userSchema = new Schema<IUserDocument>(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, select: false },
    role: { type: Number, enum: UserRole, required: true },
    contact: { type: String },
    address: { type: String },
    profilePicture: { type: String },
    isVerifed: { type: Boolean, default: false },
    accountStatus: {
      type: Number,
      enum: ACCOUNT_STATUS,
      default: ACCOUNT_STATUS.INACTIVE,
    },
    otp: { type: String, select: false },
    otpExpiry: { type: Date, select: false },
    lastLogin: { type: Date, select: false },
  },
  {
    timestamps: true,
  },
)

userSchema.pre('save', async function () {
  if (this.isModified('password')) {
    this.password = await bcrypt.hash(this.password, 10)
  }
})

userSchema.methods.generateOTP = async function () {
  const otp = crypto.randomInt(1000, 9999).toString()
  const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex')
  this.otp = hashedOtp
  this.otpExpiry = new Date(Date.now() + OTP_EXPIRY_TIME)
  await this.save()
  return otp
}

userSchema.methods.verifyOTP = async function (otp: string) {
  const hashedOtp = crypto.createHash('sha256').update(otp).digest('hex')
  return this.otp === hashedOtp && this.otpExpiry > new Date()
}

userSchema.methods.comparePassword = async function (
  candidatePassword: string,
): Promise<boolean> {
  return await bcrypt.compare(candidatePassword, this.password)
}

userSchema.methods.toJSON = function () {
  const user = this.toObject()
  delete user.password
  return user
}

export const User = model<IUserDocument>('User', userSchema)
