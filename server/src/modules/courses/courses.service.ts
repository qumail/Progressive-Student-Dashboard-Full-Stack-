import mongoose from 'mongoose';
import { Enrollment } from '../../models/Enrollment';
import { Course, Lesson } from '../../models/Course';
import { Activity } from '../../models/Activity';
import { AppError, ErrorCodes } from '../../utils/errors';
import { CourseQuery } from './courses.schema';

async function getCompletedLessonIds(studentId: string): Promise<Set<string>> {
  const results = await Activity.aggregate([
    {
      $match: {
        studentId: new mongoose.Types.ObjectId(studentId),
        type: 'LESSON_COMPLETED',
      },
    },
    { $sort: { createdAt: -1 } },
    { $group: { _id: '$lessonId' } },
  ]);
  return new Set(results.map((r) => r._id.toString()));
}

function deriveStatus(progress: number): 'not_started' | 'in_progress' | 'completed' {
  if (progress === 0) return 'not_started';
  if (progress >= 100) return 'completed';
  return 'in_progress';
}

async function getCourseProgressForStudent(studentId: string, courseId: string) {
  const lessons = await Lesson.find({
    courseId: new mongoose.Types.ObjectId(courseId),
  }).sort({ order: 1 });

  const completedIds = await getCompletedLessonIds(studentId);
  const totalLessons = lessons.length;
  const completedLessons = lessons.filter((l) => completedIds.has(l._id.toString())).length;
  const progress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

  return { lessons, totalLessons, completedLessons, progress, status: deriveStatus(progress), completedIds };
}

export async function listCourses(studentId: string, query: CourseQuery) {
  const enrollments = await Enrollment.find({
    studentId: new mongoose.Types.ObjectId(studentId),
  });

  const courseIds = enrollments.map((e) => e.courseId);
  if (courseIds.length === 0) {
    return { courses: [], pagination: { page: query.page, limit: query.limit, total: 0, totalPages: 0 } };
  }

  const filter: Record<string, unknown> = { _id: { $in: courseIds } };
  if (query.search) {
    filter.$or = [
      { title: { $regex: query.search, $options: 'i' } },
      { description: { $regex: query.search, $options: 'i' } },
      { category: { $regex: query.search, $options: 'i' } },
    ];
  }

  const allCourses = await Course.find(filter).sort({ title: 1 });
  const completedIds = await getCompletedLessonIds(studentId);

  const coursesWithProgress = await Promise.all(
    allCourses.map(async (course) => {
      const lessons = await Lesson.find({ courseId: course._id });
      const totalLessons = lessons.length;
      const completedLessons = lessons.filter((l) => completedIds.has(l._id.toString())).length;
      const progress = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
      const status = deriveStatus(progress);

      return {
        id: course._id.toString(),
        title: course.title,
        description: course.description,
        category: course.category,
        totalLessons,
        completedLessons,
        progress,
        status,
      };
    })
  );

  let filtered = coursesWithProgress;
  if (query.status) {
    filtered = coursesWithProgress.filter((c) => c.status === query.status);
  }

  const total = filtered.length;
  const totalPages = Math.ceil(total / query.limit);
  const start = (query.page - 1) * query.limit;
  const courses = filtered.slice(start, start + query.limit);

  return {
    courses,
    pagination: { page: query.page, limit: query.limit, total, totalPages },
  };
}

export async function getCourseById(studentId: string, courseId: string) {
  const enrollment = await Enrollment.findOne({
    studentId: new mongoose.Types.ObjectId(studentId),
    courseId: new mongoose.Types.ObjectId(courseId),
  });

  if (!enrollment) {
    throw new AppError(404, ErrorCodes.NOT_FOUND, 'Course not found');
  }

  const course = await Course.findById(courseId);
  if (!course) {
    throw new AppError(404, ErrorCodes.NOT_FOUND, 'Course not found');
  }

  const { lessons, totalLessons, completedLessons, progress, status, completedIds } =
    await getCourseProgressForStudent(studentId, courseId);

  return {
    course: {
      id: course._id.toString(),
      title: course.title,
      description: course.description,
      category: course.category,
    },
    lessons: lessons.map((l) => ({
      id: l._id.toString(),
      title: l.title,
      description: l.description,
      order: l.order,
      duration: l.duration,
      completed: completedIds.has(l._id.toString()),
    })),
    progress: {
      completedLessons,
      totalLessons,
      progress,
      status,
    },
  };
}
