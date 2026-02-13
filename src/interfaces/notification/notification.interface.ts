import { Document, Types } from 'mongoose'
import { UserRole } from '../../enums/user/user.enum'


export interface INotification extends Document {
  eventName: string
  recipient: Types.ObjectId | string
  recipientRole: UserRole
  message: string
  isRead: boolean
  sourceId?: Types.ObjectId | string
  readAt?: Date
}
