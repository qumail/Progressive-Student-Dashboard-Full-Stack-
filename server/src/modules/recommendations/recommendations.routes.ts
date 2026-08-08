import { Router } from 'express';
import {
  authenticate,
  requireStudent,
} from '../../middleware/auth';
import {
  getRecommendationsController,
} from './recommendations.controller';

const router = Router();

router.get(
  '/',
  authenticate,
  requireStudent,
  getRecommendationsController
);

export default router;