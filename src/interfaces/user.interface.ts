import { ACCOUNT_STATUS } from '../enums/auth.enum'
import { UserRole } from '../enums/user.enum'

export interface IUser {
  fullName: string
  email: string
  password?: string
  role: UserRole
  contact: string
  address: string
  isVerifed: boolean
  accountStatus: ACCOUNT_STATUS
  otp?: string
  otpExpiry?: Date
  lastLogin?: Date
}
