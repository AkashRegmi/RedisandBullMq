// src/configs/socket.config.ts
import { Server as IOServer } from 'socket.io';
import { socketAuthMiddleware } from '../middlewares/socket.middleware';

export const setupSocket = (io: IOServer) => {
  io.use(socketAuthMiddleware);

  io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    // Join a room for the user's role
    const role = socket.data.user?.role;
    if (role) socket.join(role);

    socket.on('disconnect', () => {
      console.log('User disconnected:', socket.id);
    });
  });
};
