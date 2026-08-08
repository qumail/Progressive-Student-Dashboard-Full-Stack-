import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import * as authService from './auth.service';
import { RegisterInput, LoginInput } from './auth.schema';

export async function register(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await authService.registerUser(req.body as RegisterInput);
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function login(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const result = await authService.loginUser(req.body as LoginInput);
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

export async function me(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const user = await authService.getMe(req.user!.userId);
    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}
