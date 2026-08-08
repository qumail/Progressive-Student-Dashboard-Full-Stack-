import { Response, NextFunction } from 'express';
import { AuthRequest } from '../../middleware/auth';
import {
  AppError,
  ErrorCodes,
} from '../../utils/errors';
import {
  getRecommendations,
} from './recommendations.service';

export async function getRecommendationsController(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const studentId = req.user?.userId;

    if (!studentId) {
      next(
        new AppError(
          401,
          ErrorCodes.UNAUTHORIZED,
          'Authentication required'
        )
      );
      return;
    }

    const recommendations =
      await getRecommendations(studentId);

    res.status(200).json({
      success: true,
      data: {
        recommendations,
      },
    });
  } catch (error) {
    next(error);
  }
}