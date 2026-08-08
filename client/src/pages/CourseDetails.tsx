import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { completeLesson, getCourseById } from '../services/courses';
import { CourseDetail } from '../types';
import { formatMinutes, getStatusColor, getStatusLabel } from '../utils/formatters';
import { Header } from '../components/dashboard/Header';
import { Button, Card, ErrorAlert, LoadingSpinner } from '../components/common/UI';

export default function CourseDetails() {
  const { courseId } = useParams<{ courseId: string }>();
  const [data, setData] = useState<CourseDetail | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState<string | null>(null);

  const loadCourse = () => {
    if (!courseId) return;
    setLoading(true);
    getCourseById(courseId)
      .then(setData)
      .catch((err) => setError(err.message || 'Failed to load course'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCourse();
  }, [courseId]);

  const handleComplete = async (lessonId: string, duration: number) => {
    setCompleting(lessonId);
    try {
      await completeLesson(lessonId, duration);
      loadCourse();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to complete lesson');
    } finally {
      setCompleting(null);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (error && !data) return <div className="p-8"><ErrorAlert message={error} /></div>;
  if (!data) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Link to="/dashboard" className="text-sm text-primary-600 hover:underline mb-4 inline-block">
          &larr; Back to Dashboard
        </Link>

        {error && <div className="mb-4"><ErrorAlert message={error} /></div>}

        <Card className="mb-6">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-xs font-medium text-primary-600 uppercase tracking-wide">
                {data.course.category}
              </span>
              <h1 className="text-2xl font-bold text-gray-900 mt-1">{data.course.title}</h1>
              <p className="text-gray-600 mt-2">{data.course.description}</p>
            </div>
            <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(data.progress.status)}`}>
              {getStatusLabel(data.progress.status)}
            </span>
          </div>

          <div className="mt-4">
            <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
              <span>
                {data.progress.completedLessons} / {data.progress.totalLessons} lessons completed
              </span>
              <span className="font-medium">{data.progress.progress}%</span>
            </div>
            <div className="bg-gray-200 rounded-full h-2">
              <div
                className="bg-primary-600 h-2 rounded-full"
                style={{ width: `${data.progress.progress}%` }}
              />
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Lessons</h2>
          <div className="space-y-3">
            {data.lessons.map((lesson) => (
              <div
                key={lesson.id}
                className={`flex items-center justify-between p-4 rounded-lg border ${
                  lesson.completed ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-medium text-gray-600">
                    {lesson.order}
                  </span>
                  <div>
                    <p className="font-medium text-gray-900">{lesson.title}</p>
                    <p className="text-sm text-gray-500">{lesson.description}</p>
                    <p className="text-xs text-gray-400 mt-1">{formatMinutes(lesson.duration)}</p>
                  </div>
                </div>
                {lesson.completed ? (
                  <span className="text-green-600 text-sm font-medium">Completed</span>
                ) : (
                  <Button
                    variant="primary"
                    loading={completing === lesson.id}
                    onClick={() => handleComplete(lesson.id, lesson.duration)}
                  >
                    Mark Complete
                  </Button>
                )}
              </div>
            ))}
          </div>
        </Card>
      </main>
    </div>
  );
}
