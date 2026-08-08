import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import { CreateActivityInput } from './activities.schema';
import * as activitiesService from './activities.service';

export async function createActivity(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await activitiesService.createActivity(
      req.user!.userId,
      req.body as CreateActivityInput
    );
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}
