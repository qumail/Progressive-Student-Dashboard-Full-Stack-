import express from 'express';
import cors from 'cors';

import authRoutes from './modules/auth/auth.routes';
import dashboardRoutes from './modules/dashboard/dashboard.routes';
import coursesRoutes from './modules/courses/courses.routes';
import activitiesRoutes from './modules/activities/activities.routes';
import { errorHandler } from './middleware/errorHandler';
import recommendationsRoutes from './modules/recommendations/recommendations.routes';

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
  })
);

app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/activities', activitiesRoutes);
app.use('/api/recommendations', recommendationsRoutes);

app.use(errorHandler);

export default app;