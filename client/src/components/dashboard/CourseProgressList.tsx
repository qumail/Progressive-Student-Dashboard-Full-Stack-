import { Link } from 'react-router-dom';
import { CourseProgress } from '../../types';
import { getStatusColor, getStatusLabel } from '../../utils/formatters';
import { Card } from '../common/UI';

interface CourseProgressListProps {
  courses: CourseProgress[];
}

export function CourseProgressList({ courses }: CourseProgressListProps) {
  return (
    <Card>
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Course Progress</h2>
      <div className="space-y-4">
        {courses.map((course) => (
          <Link
            key={course.courseId}
            to={`/courses/${course.courseId}`}
            className="block hover:bg-gray-50 -mx-2 px-2 py-2 rounded-lg transition-colors"
          >
            <div className="flex items-center justify-between mb-1">
              <span className="font-medium text-gray-900">{course.title}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full ${getStatusColor(course.status)}`}>
                {getStatusLabel(course.status)}
              </span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex-1 bg-gray-200 rounded-full h-2">
                <div
                  className="bg-primary-600 h-2 rounded-full transition-all"
                  style={{ width: `${course.progress}%` }}
                />
              </div>
              <span className="text-sm font-medium text-gray-600 w-12 text-right">
                {course.progress}%
              </span>
            </div>
            <p className="text-xs text-gray-400 mt-1">
              {course.completedLessons} / {course.totalLessons} lessons
            </p>
          </Link>
        ))}
      </div>
    </Card>
  );
}
