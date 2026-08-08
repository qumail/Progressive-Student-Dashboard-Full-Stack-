import mongoose from 'mongoose';
import { Lesson } from '../../models/Course';
import { Enrollment, EnrollmentStatus } from '../../models/Enrollment';
import { Activity } from '../../models/Activity';
import { AppError, ErrorCodes } from '../../utils/errors';
import { CreateActivityInput } from './activities.schema';

function deriveEnrollmentStatus(completed: number, total: number): EnrollmentStatus {
  if (completed === 0) return 'not_started';
  if (completed >= total) return 'completed';
  return 'in_progress';
}

export async function createActivity(studentId: string, input: CreateActivityInput) {
  const lesson = await Lesson.findById(input.lessonId);
  if (!lesson) {
    throw new AppError(404, ErrorCodes.NOT_FOUND, 'Lesson not found');
  }

  const enrollment = await Enrollment.findOne({
    studentId: new mongoose.Types.ObjectId(studentId),
    courseId: lesson.courseId,
  });

  if (!enrollment) {
    throw new AppError(403, ErrorCodes.FORBIDDEN, 'Not enrolled in this course');
  }

  const activity = await Activity.create({
    studentId: new mongoose.Types.ObjectId(studentId),
    courseId: lesson.courseId,
    lessonId: lesson._id,
    type: 'LESSON_COMPLETED',
    timeSpent: input.timeSpent,
  });

  const lessons = await Lesson.find({ courseId: lesson.courseId });
  const completedResults = await Activity.aggregate([
    {
      $match: {
        studentId: new mongoose.Types.ObjectId(studentId),
        courseId: lesson.courseId,
        type: 'LESSON_COMPLETED',
      },
    },
    { $sort: { createdAt: -1 } },
    { $group: { _id: '$lessonId' } },
  ]);

  const completedCount = completedResults.length;
  enrollment.status = deriveEnrollmentStatus(completedCount, lessons.length);
  await enrollment.save();

  return {
    id: activity._id.toString(),
    lessonId: activity.lessonId.toString(),
    courseId: activity.courseId.toString(),
    type: activity.type,
    timeSpent: activity.timeSpent,
    createdAt: activity.createdAt,
  };
}

export async function getRecentActivities(studentId: string, limit = 10) {
  const activities = await Activity.find({
    studentId: new mongoose.Types.ObjectId(studentId),
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .populate('lessonId', 'title')
    .populate('courseId', 'title');

  return activities.map((a) => ({
    id: a._id.toString(),
    type: a.type,
    timeSpent: a.timeSpent,
    createdAt: a.createdAt,
    lessonTitle: (a.lessonId as unknown as { title: string })?.title || 'Unknown',
    courseTitle: (a.courseId as unknown as { title: string })?.title || 'Unknown',
  }));
}
