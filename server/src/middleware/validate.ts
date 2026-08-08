import { Request, Response, NextFunction } from 'express';
import { ZodSchema } from 'zod';
import { AppError, ErrorCodes } from '../utils/errors';

export function validate(
  schema: ZodSchema,
  source: 'body' | 'query' | 'params' = 'body'
) {
  return (
    req: Request,
    _res: Response,
    next: NextFunction
  ): void => {
    const result = schema.safeParse(req[source]);

    if (!result.success) {
      const details = result.error.flatten();

      next(
        new AppError(
          400,
          ErrorCodes.VALIDATION_ERROR,
          'Invalid request data',
          {
            fieldErrors: details.fieldErrors,
            formErrors: details.formErrors,
          }
        )
      );
      return;
    }

    if (source === 'body') {
      req.body = result.data;
    } else if (source === 'query') {
      Object.assign(req.query, result.data);
    } else {
      Object.assign(req.params, result.data);
    }

    next();
  };
}