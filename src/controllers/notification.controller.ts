// src/controllers/notification.controller.ts
import { Request, Response } from 'express';
import * as NotificationService from '../services/notification.service';
import { Server } from 'socket.io';
import { UserRole } from '../enums/user.enum';

export const sendNotification = (io: Server) => async () => {
  const {eventName, message, role, userId } = req.body as {
    eventName: string;
    message: string;
    role: number;
    userId?: string;
  };

  try {
    const notification = await NotificationService.createNotification(eventName, message, role, userId);

    // emit to the role room
    io.to(role).emit(eventName, notification);

  } catch (err: any) {
    res.status(500).json({ success: false, message: err.message });
  }
};


