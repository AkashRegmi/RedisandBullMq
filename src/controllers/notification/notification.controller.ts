// src/controllers/notification.controller.ts
import { Request, Response } from 'express'
import { NotificationService } from '../../services/notification/notification.service'



export const getUserNotificationsController = async (
  req: Request,
  res: Response,
) => {
  const userId = (req as any).user.id // from auth middleware

  const page = Number(req.query.page) || 1
  const limit = Number(req.query.limit) || 10

  const result = await NotificationService.getUserNotifications(
    userId,
    page,
    limit,
  )

  res.status(200).json({
    success: true,
    ...result,
  })
}
