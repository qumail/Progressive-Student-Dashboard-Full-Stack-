export interface User {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'mentor';
  createdAt: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface DashboardStats {
  completedLessons: number;
  totalLessons: number;
  totalTimeSpent: number;
  overallProgress: number;
  courseCount: number;
}

export interface CourseProgress {
  courseId: string;
  title: string;
  completedLessons: number;
  totalLessons: number;
  progress: number;
  status: 'not_started' | 'in_progress' | 'completed';
}

export interface ActivityTrendPoint {
  date: string;
  timeSpent: number;
}

export interface CompletionDistribution {
  completed: number;
  inProgress: number;
  notStarted: number;
}

export interface DashboardData {
  stats: DashboardStats;
  courseProgress: CourseProgress[];
  activityTrend: ActivityTrendPoint[];
  completionDistribution: CompletionDistribution;
}

export interface CourseListItem {
  id: string;
  title: string;
  description: string;
  category: string;
  totalLessons: number;
  completedLessons: number;
  progress: number;
  status: 'not_started' | 'in_progress' | 'completed';
}

export interface LessonItem {
  id: string;
  title: string;
  description: string;
  order: number;
  duration: number;
  completed: boolean;
}

export interface CourseDetail {
  course: {
    id: string;
    title: string;
    description: string;
    category: string;
  };
  lessons: LessonItem[];
  progress: {
    completedLessons: number;
    totalLessons: number;
    progress: number;
    status: 'not_started' | 'in_progress' | 'completed';
  };
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, unknown>;
  };
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

/* =========================
   Recommendations
   ========================= */

export type RecommendationType =
  | 'CONTINUE_COURSE'
  | 'START_COURSE'
  | 'RETURN_TO_COURSE';

export interface Recommendation {
  type: RecommendationType;
  title: string;
  description: string;
  courseId: string;
  lessonId: string;
  priority: number;
}

export interface RecommendationsData {
  recommendations: Recommendation[];
}
