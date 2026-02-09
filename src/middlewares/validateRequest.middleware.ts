import { ZodObject, ZodError } from 'zod';
import { Request, Response, NextFunction } from 'express';

type ValidationSchemas = {
  body?: ZodObject;
  query?: ZodObject;
  params?: ZodObject;
};

export const validateRequest =
  (schemas: ValidationSchemas) =>
  (req: Request, res: Response, next: NextFunction) => {
    try {
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }

      if (schemas.query) {
        req.query = schemas.query.parse(req.query) as any;
      }

      if (schemas.params) {
        req.params = schemas.params.parse(req.params) as any;
      }

      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const message = error.issues
          .map(err => `${err.path.join('.')} ${err.message}`)
          .join(', ');

        return res.status(400).json({
          success: false,
          message,
        });
      }

      next(error);
    }
  };
