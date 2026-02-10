import { NextFunction, Request, Response } from 'express'
import { deleteUploadedFiles } from '../utils/fileCleanup'
import { ZodError } from 'zod'

export const globalErrorHandler = (
  err: any,
  req: Request,
  res: Response,
  _next: NextFunction,
) => {
  //cleanup uploaded files if any
  if (req.file || req.files) {
    deleteUploadedFiles(req.file || req.files)
  }

  let statusCode = err.statusCode || 500
  let message = err.message || 'Something went wrong'
  if (err instanceof ZodError) {
    const requiredFields = Array.from(
      new Set(
        err.issues
          .map((e:any) => e.path[e.path.length - 1])
          .filter(Boolean),
      ),
    )

    const formattedFields = requiredFields.map((field:any) =>
      field
        .toString()
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, (c) => c.toUpperCase()),
    )

    const message =
      formattedFields.length === 1
        ? `${formattedFields[0]} is required.`
        : `${formattedFields.slice(0, -1).join(', ')} and ${formattedFields[formattedFields.length - 1]} are required.`

    return res.status(400).json({
      success: false,
      message,
    })
  }
  // MongoDB invalid ObjectId
  if (err.name === 'CastError') {
    statusCode = 400
    message = 'Invalid ID format'
  }

  // MongoDB duplicate key error
  if (err.code === 11000) {
    statusCode = 409
    const field = Object.keys(err.keyValue)[0]
    message = `${field
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, (c) => c.toUpperCase())} already exists`
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400

    const fields = Object.keys(err.errors).map((field) =>
      field.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()),
    )

    if (fields.length === 1) {
      message = `${fields[0]} is required.`
    } else if (fields.length === 2) {
      message = `${fields[0]} and ${fields[1]} are required.`
    } else {
      message = `${fields.slice(0, -1).join(', ')} and ${
        fields[fields.length - 1]
      } are required.`
    }
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === 'development' && {
      stack: err.stack,
    }),
  })
}
