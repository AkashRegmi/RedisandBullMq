import { Server } from "socket.io";
import { UserRole } from "../enums/user.enum";
import { NotificationModel } from "../models/notification.model";
import { INotification } from "../interfaces/notification.interface";

export const createNotification = async (
  eventName: string,
  message: string,
  role: UserRole,
  userId?: string,
) => {
  const notification = new NotificationModel({
    eventName,
    
    message,
    role,
    userId,
  });
  return notification.save();
};

export const getNotificationsByRole = async (role: UserRole) => {
  return NotificationModel.find({ role }).sort({ createdAt: -1 });
};

export const markNotificationRead = async (id: string) => {
  return NotificationModel.findByIdAndUpdate(id, { read: true }, { new: true });
};




export const sendNotification = async (
  io: Server,
  options: INotification,
): Promise<INotification> => {
  const { eventName, message, role, userId } = options;

  // Save to database
  const notification = await NotificationModel.create({
    title: eventName,
    message,
    role,
    userId,
  });

  // Emit to role-based room
  io.to(role as unknown as string).emit(eventName, notification);

  // Emit to specific user if userId is provided
  if (userId) {
    io.to(userId as string).emit(eventName, notification);
  }

  return notification;
};

export const getNotifications = async (role?: UserRole, userId?: string) => {
  const query: any = {};
  if (role) query.role = role;
  if (userId) query.userId = userId;

  return NotificationModel.find(query).sort({ createdAt: -1 });
};


export const markAsRead = async (notificationId: string) => {
  return NotificationModel.findByIdAndUpdate(notificationId, { read: true }, { new: true });
};


export const cleanupOldNotifications = async (days = 30) => {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);

  const result = await NotificationModel.deleteMany({ createdAt: { $lt: cutoff } });
  console.log(`Deleted ${result.deletedCount} notifications older than ${days} days`);
};
