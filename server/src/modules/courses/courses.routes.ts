import { Router } from 'express';
import { authenticate, requireStudent } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { courseQuerySchema, courseIdSchema } from './courses.schema';
import * as coursesController from './courses.controller';

const router = Router();

router.get(
  '/',
  authenticate,
  requireStudent,
  validate(courseQuerySchema, 'query'),
  coursesController.listCourses
);

router.get(
  '/:id',
  authenticate,
  requireStudent,
  validate(courseIdSchema, 'params'),
  coursesController.getCourse
);

export default router;
