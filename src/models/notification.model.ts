// src/models/Notification.model.ts
import mongoose, { Schema } from 'mongoose'
import { UserRole } from '../enums/user.enum'
import { INotification } from '../interfaces/notification.interface'

const NotificationSchema: Schema = new Schema<INotification>(
  {
    eventName: { type: String, required: true },
    message: { type: String, required: true },
    role: { type: Number, enum: UserRole, required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: false },
    read: { type: Boolean, default: false },
  },
  { timestamps: true },
)

export const NotificationModel = mongoose.model<INotification>(
  'Notification',
  NotificationSchema,
)
