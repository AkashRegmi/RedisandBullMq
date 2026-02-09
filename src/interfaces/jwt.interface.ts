import { UserRole } from "../enums/user.enum"

export interface JwtPayload {
  id: string
  role: UserRole
  email: string
}
