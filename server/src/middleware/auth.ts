import { Request, Response, NextFunction } from 'express';
import { verifyToken, JwtPayload } from '../utils/jwt';
import { AppError, ErrorCodes } from '../utils/errors';

export interface AuthRequest extends Request {
  user?: JwtPayload;
}

export function authenticate(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): void {
  const header = req.headers.authorization;

  if (!header?.startsWith('Bearer ')) {
    next(
      new AppError(
        401,
        ErrorCodes.UNAUTHORIZED,
        'Authentication required'
      )
    );
    return;
  }

  const token = header.substring(7).trim();

  if (!token) {
    next(
      new AppError(
        401,
        ErrorCodes.UNAUTHORIZED,
        'Authentication required'
      )
    );
    return;
  }

  try {
    req.user = verifyToken(token);
    next();
  } catch {
    next(
      new AppError(
        401,
        ErrorCodes.UNAUTHORIZED,
        'Invalid or expired token'
      )
    );
  }
}

export function requireStudent(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): void {
  if (req.user?.role !== 'student') {
    next(
      new AppError(
        403,
        ErrorCodes.FORBIDDEN,
        'Student access required'
      )
    );
    return;
  }

  next();
}

export function requireMentor(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): void {
  if (req.user?.role !== 'mentor') {
    next(
      new AppError(
        403,
        ErrorCodes.FORBIDDEN,
        'Mentor access required'
      )
    );
    return;
  }

  next();
}