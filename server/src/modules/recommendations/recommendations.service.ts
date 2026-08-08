import { Types } from 'mongoose';
import { Course, Lesson } from '../../models/Course';
import { Activity } from '../../models/Activity';
import {
  Recommendation,
  RecommendationTypes,
} from './recommendations.schema';

const INACTIVITY_DAYS = 3;
const MAX_RECOMMENDATIONS = 3;

interface CourseProgress {
  courseId: string;
  courseTitle: string;
  totalLessons: number;
  completedLessons: number;
  progress: number;
  nextLessonId?: string;
  nextLessonTitle?: string;
  lastActivityAt?: Date;
}

export async function getRecommendations(
  studentId: string
): Promise<Recommendation[]> {
  /*
   * 1. Get all courses.
   */
  const courses = await Course.find()
    .sort({ createdAt: 1 })
    .lean();

  if (courses.length === 0) {
    return [];
  }

  const courseIds = courses.map((course) => course._id);

  /*
   * 2. Get all lessons for all courses.
   *
   * Lessons are stored separately from Course.
   */
  const lessons = await Lesson.find({
    courseId: { $in: courseIds },
  })
    .sort({ courseId: 1, order: 1 })
    .lean();

  /*
   * 3. Get all activities for this student.
   *
   * Activity already contains:
   * - courseId
   * - lessonId
   * - type
   * - createdAt
   *
   * Therefore we don't need to populate anything.
   */
  const activities = await Activity.find({
    studentId: new Types.ObjectId(studentId),
  })
    .sort({ createdAt: -1 })
    .lean();

  /*
   * 4. Build a Set of completed lesson IDs.
   *
   * Every Activity currently represents:
   * LESSON_COMPLETED
   */
  const completedLessonIds = new Set<string>();

  for (const activity of activities) {
    if (activity.type === 'LESSON_COMPLETED') {
      completedLessonIds.add(
        String(activity.lessonId)
      );
    }
  }

  /*
   * 5. Group lessons by course.
   *
   * This avoids repeatedly filtering the lessons array.
   */
  const lessonsByCourse = new Map<
    string,
    (typeof lessons)[number][]
  >();

  for (const lesson of lessons) {
    const courseId = String(lesson.courseId);

    const courseLessons =
      lessonsByCourse.get(courseId) ?? [];

    courseLessons.push(lesson);

    lessonsByCourse.set(
      courseId,
      courseLessons
    );
  }

  /*
   * 6. Find the most recent activity for each course.
   *
   * Activities are sorted newest first.
   */
  const lastActivityByCourse = new Map<
    string,
    Date
  >();

  for (const activity of activities) {
    const courseId = String(activity.courseId);

    if (!lastActivityByCourse.has(courseId)) {
      lastActivityByCourse.set(
        courseId,
        new Date(activity.createdAt)
      );
    }
  }

  /*
   * 7. Calculate progress for every course.
   */
  const courseProgress: CourseProgress[] = [];

  for (const course of courses) {
    const courseId = String(course._id);

    const courseLessons =
      lessonsByCourse.get(courseId) ?? [];

    /*
     * Ignore courses that don't contain lessons.
     */
    if (courseLessons.length === 0) {
      continue;
    }

    /*
     * Count completed lessons.
     */
    const completedLessons =
      courseLessons.filter((lesson) =>
        completedLessonIds.has(
          String(lesson._id)
        )
      );

    const completedCount =
      completedLessons.length;

    /*
     * Calculate percentage.
     */
    const progress = Math.round(
      (completedCount /
        courseLessons.length) *
        100
    );

    /*
     * Lessons are sorted by `order`,
     * therefore the first incomplete lesson
     * is the next lesson to recommend.
     */
    const nextLesson = courseLessons.find(
      (lesson) =>
        !completedLessonIds.has(
          String(lesson._id)
        )
    );

    courseProgress.push({
      courseId,
      courseTitle: course.title,
      totalLessons: courseLessons.length,
      completedLessons: completedCount,
      progress,
      nextLessonId: nextLesson
        ? String(nextLesson._id)
        : undefined,
      nextLessonTitle: nextLesson?.title,
      lastActivityAt:
        lastActivityByCourse.get(courseId),
    });
  }

  /*
   * 8. Generate recommendations.
   */
  const recommendations: Recommendation[] = [];

  /*
   * ------------------------------------------------
   * RULE 1: CONTINUE_COURSE
   * ------------------------------------------------
   *
   * Student has started the course but hasn't
   * completed it.
   */
  for (const course of courseProgress) {
    if (
      course.progress > 0 &&
      course.progress < 100 &&
      course.nextLessonId
    ) {
      recommendations.push({
        type: RecommendationTypes.CONTINUE_COURSE,

        title:
          `Continue ${course.courseTitle}`,

        description:
          `You're ${course.progress}% through this course. ` +
          `Continue with ${course.nextLessonTitle}.`,

        courseId: course.courseId,

        lessonId: course.nextLessonId,

        priority: 1,
      });
    }
  }

  /*
   * ------------------------------------------------
   * RULE 2: START_COURSE
   * ------------------------------------------------
   *
   * Student has not completed any lesson
   * in this course.
   */
  for (const course of courseProgress) {
    if (
      course.progress === 0 &&
      course.nextLessonId
    ) {
      recommendations.push({
        type: RecommendationTypes.START_COURSE,

        title:
          `Start ${course.courseTitle}`,

        description:
          `Begin your ${course.courseTitle} course ` +
          `with ${course.nextLessonTitle}.`,

        courseId: course.courseId,

        lessonId: course.nextLessonId,

        priority: 2,
      });
    }
  }

  /*
   * ------------------------------------------------
   * RULE 3: RETURN_TO_COURSE
   * ------------------------------------------------
   *
   * Student has made progress but hasn't interacted
   * with the course recently.
   */
  const inactivityThreshold = new Date();

  inactivityThreshold.setDate(
    inactivityThreshold.getDate() -
      INACTIVITY_DAYS
  );

  for (const course of courseProgress) {
    if (
      course.progress > 0 &&
      course.progress < 100 &&
      course.nextLessonId &&
      course.lastActivityAt &&
      course.lastActivityAt <
        inactivityThreshold
    ) {
      recommendations.push({
        type:
          RecommendationTypes.RETURN_TO_COURSE,

        title:
          `Get back to ${course.courseTitle}`,

        description:
          `You haven't studied this course recently. ` +
          `Continue with ${course.nextLessonTitle}.`,

        courseId: course.courseId,

        lessonId: course.nextLessonId,

        priority: 3,
      });
    }
  }

  /*
   * 9. Sort recommendations by priority.
   *
   * 1 = highest priority
   * 2 = medium
   * 3 = lower
   */
  recommendations.sort(
    (a, b) =>
      a.priority - b.priority
  );

  /*
   * 10. Return only the top 3.
   */
  return recommendations.slice(
    0,
    MAX_RECOMMENDATIONS
  );
}