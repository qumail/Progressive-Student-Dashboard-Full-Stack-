import { Router } from 'express';
import { authenticate, requireStudent } from '../../middleware/auth';
import { validate } from '../../middleware/validate';
import { createActivitySchema } from './activities.schema';
import * as activitiesController from './activities.controller';

const router = Router();

router.post(
  '/',
  authenticate,
  requireStudent,
  validate(createActivitySchema),
  activitiesController.createActivity
);

export default router;
