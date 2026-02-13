import { Types } from 'mongoose'
import { INotification } from '../../interfaces/notification/notification.interface'
import { NotificationModel } from '../../models/notification/notification.model'
import { io } from '../../configs/socket.config'
import { UserRole } from '../../enums/user/user.enum'
import { User } from '../../models/user/user.model'

export class NotificationService {
  static async sendNotification(data: INotification) {
    const notification = await NotificationModel.create({
      ...data,
      recipient: new Types.ObjectId(data.recipient),
      sourceId: data.sourceId ? new Types.ObjectId(data.sourceId) : undefined,
    })

    // Emit to specific user room
    io.to(data.recipient.toString()).emit('new_notification', notification)

    return notification
  }

  static async sendToRole(
    role: UserRole,
    data: Omit<INotification, 'recipient'>,
  ) {
    // Save notifications for all users of that role
    const users = await User.find({ role })

    const notifications = await NotificationModel.insertMany(
      users.map((user) => ({
        ...data,
        recipient: user._id,
        recipientRole: role,
      })),
    )

    // Emit real-time to role room
    io.to(`role_${role}`).emit('new_notification', data)

    return notifications
  }
  static async getUserNotifications(
    userId: string,
    page: number,
    limit: number,
  ) {
    const skip = (page - 1) * limit

    const [notifications, total] = await Promise.all([
      NotificationModel.find({ recipient: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      NotificationModel.countDocuments({ recipient: userId }),
    ])

    return {
      notifications,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    }
  }

  static async markOneAsRead(notificationId: string, userId: string) {
    return NotificationModel.findOneAndUpdate(
      {
        _id: notificationId,
        recipient: userId, // security check
        isRead: false,
      },
      {
        isRead: true,
        readAt: new Date(),
      },
      { new: true },
    )
  }

  static async markAsRead(notificationId: string) {
    return NotificationModel.findByIdAndUpdate(
      notificationId,
      { isRead: true, readAt: new Date() },
      { new: true },
    )
  }
}
