import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import { CourseQuery } from './courses.schema';
import * as coursesService from './courses.service';

export async function listCourses(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await coursesService.listCourses(req.user!.userId, req.query as unknown as CourseQuery);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

export async function getCourse(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const data = await coursesService.getCourseById(req.user!.userId, req.params.id as string);
    res.json({ success: true, data });
  } catch (err) {
    next(err);
  }
}
