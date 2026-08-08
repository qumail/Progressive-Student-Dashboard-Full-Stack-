import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import * as dashboardService from './dashboard.service';

export async function getDashboard(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await dashboardService.getDashboard(req.user!.userId);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}
