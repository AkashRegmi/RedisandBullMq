import { Request, Response, NextFunction } from 'express';

export const globalErrorHandler = (
  err: any,
  _req: Request,
  res: Response,
  _next: NextFunction,
) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Something went wrong';

  // MongoDB invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid ID format';
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue)[0];
    message = `${field
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, c => c.toUpperCase())} already exists`;
  }

  // Mongoose validation error (FIXED)
  if (err.name === 'ValidationError') {
    statusCode = 400;

    const fields = Object.keys(err.errors).map(field =>
      field
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, c => c.toUpperCase()),
    );

    if (fields.length === 1) {
      message = `${fields[0]} is required.`;
    } else if (fields.length === 2) {
      message = `${fields[0]} and ${fields[1]} are required.`;
    } else {
      message = `${fields.slice(0, -1).join(', ')} and ${
        fields[fields.length - 1]
      } are required.`;
    }
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && {
      stack: err.stack,
    }),
  });
};
