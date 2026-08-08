import { Router } from 'express';
import { authenticate, requireStudent } from '../../middleware/auth';
import * as dashboardController from './dashboard.controller';

const router = Router();

router.get('/', authenticate, requireStudent, dashboardController.getDashboard);

export default router;
