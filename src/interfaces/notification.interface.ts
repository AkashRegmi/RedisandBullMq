import mongoose from "mongoose";
import { UserRole } from "../enums/user.enum";

export interface INotification extends Document {
  eventName: string;
  message: string;
  role: number;
  userId?: mongoose.Types.ObjectId | string;
  read: boolean;
}
