import { NextFunction, Request, Response } from 'express'
import { ZodError, ZodObject } from 'zod'

type ValidationSchemas = {
  body?: ZodObject
  query?: ZodObject
  params?: ZodObject
}

export const validateRequest =
  (schemas: ValidationSchemas) =>
  (req: Request, res: Response, next: NextFunction) => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body)
      }

      if (schemas.query) {
        req.query = schemas.query.parse(req.query) as any
      }

      if (schemas.params) {
        req.params = schemas.params.parse(req.params) as any
      }

      next()
    } catch (error) {
      if (error instanceof ZodError) {
        const requiredFields = Array.from(
          new Set(
            error.issues
              .map((err) => err.path[err.path.length - 1])
              .filter(Boolean),
          ),
        )

        const formattedFields = requiredFields.map((field) =>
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

      next(error)
    }
  }
