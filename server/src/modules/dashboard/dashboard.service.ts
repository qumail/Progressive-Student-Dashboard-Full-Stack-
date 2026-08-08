import mongoose from 'mongoose';
import { Enrollment } from '../../models/Enrollment';
import { Lesson } from '../../models/Course';
import { Activity } from '../../models/Activity';
import { Course } from '../../models/Course';

interface DedupedActivity {
  lessonId: mongoose.Types.ObjectId;
  courseId: mongoose.Types.ObjectId;
  timeSpent: number;
  createdAt: Date;
}

async function getDedupedActivities(studentId: string): Promise<DedupedActivity[]> {
  const results = await Activity.aggregate([
    {
      $match: {
        studentId: new mongoose.Types.ObjectId(studentId),
        type: 'LESSON_COMPLETED',
      },
    },
    { $sort: { createdAt: -1 } },
    {
      $group: {
        _id: '$lessonId',
        timeSpent: { $first: '$timeSpent' },
        createdAt: { $first: '$createdAt' },
        courseId: { $first: '$courseId' },
      },
    },
  ]);

  return results.map((r) => ({
    lessonId: r._id,
    courseId: r.courseId,
    timeSpent: r.timeSpent,
    createdAt: r.createdAt,
  }));
}

function deriveStatus(progress: number): 'not_started' | 'in_progress' | 'completed' {
  if (progress === 0) return 'not_started';
  if (progress >= 100) return 'completed';
  return 'in_progress';
}

export async function getDashboard(studentId: string) {
  const enrollments = await Enrollment.find({
    studentId: new mongoose.Types.ObjectId(studentId),
  });

  const courseIds = enrollments.map((e) => e.courseId);
  const courses = await Course.find({ _id: { $in: courseIds } });
  const courseMap = new Map(courses.map((c) => [c._id.toString(), c]));

  const allLessons = await Lesson.find({ courseId: { $in: courseIds } }).sort({
    courseId: 1,
    order: 1,
  });

  const lessonsByCourse = new Map<string, typeof allLessons>();
  for (const lesson of allLessons) {
    const key = lesson.courseId.toString();
    if (!lessonsByCourse.has(key)) lessonsByCourse.set(key, []);
    lessonsByCourse.get(key)!.push(lesson);
  }

  const dedupedActivities = await getDedupedActivities(studentId);
  const completedLessonIds = new Set(dedupedActivities.map((a) => a.lessonId.toString()));

  const totalLessons = allLessons.length;
  const completedLessons = dedupedActivities.length;
  const totalTimeSpent = dedupedActivities.reduce((sum, a) => sum + a.timeSpent, 0);
  const overallProgress =
    totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  const courseProgress = enrollments.map((enrollment) => {
    const courseId = enrollment.courseId.toString();
    const course = courseMap.get(courseId);
    const lessons = lessonsByCourse.get(courseId) || [];
    const courseTotal = lessons.length;
    const courseCompleted = lessons.filter((l) =>
      completedLessonIds.has(l._id.toString())
    ).length;
    const progress = courseTotal > 0 ? Math.round((courseCompleted / courseTotal) * 100) : 0;

    return {
      courseId,
      title: course?.title || 'Unknown Course',
      completedLessons: courseCompleted,
      totalLessons: courseTotal,
      progress,
      status: deriveStatus(progress),
    };
  });

  const trendMap = new Map<string, number>();
  for (const activity of dedupedActivities) {
    const date = activity.createdAt.toISOString().split('T')[0];
    trendMap.set(date, (trendMap.get(date) || 0) + activity.timeSpent);
  }

  const activityTrend = Array.from(trendMap.entries())
    .map(([date, timeSpent]) => ({ date, timeSpent }))
    .sort((a, b) => a.date.localeCompare(b.date));

  let completed = 0;
  let inProgress = 0;
  let notStarted = 0;

  for (const cp of courseProgress) {
    if (cp.status === 'completed') completed++;
    else if (cp.status === 'in_progress') inProgress++;
    else notStarted++;
  }

  return {
    stats: {
      completedLessons,
      totalLessons,
      totalTimeSpent,
      overallProgress,
      courseCount: enrollments.length,
    },
    courseProgress,
    activityTrend,
    completionDistribution: {
      completed,
      inProgress,
      notStarted,
    },
  };
}
