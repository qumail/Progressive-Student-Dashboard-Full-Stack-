import { apiRequest } from './api';
import { CourseDetail, CourseListItem } from '../types';

interface CoursesResponse {
  courses: CourseListItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export async function getCourses(params?: {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
}): Promise<CoursesResponse> {
  const searchParams = new URLSearchParams();
  if (params?.page) searchParams.set('page', String(params.page));
  if (params?.limit) searchParams.set('limit', String(params.limit));
  if (params?.search) searchParams.set('search', params.search);
  if (params?.status) searchParams.set('status', params.status);

  const query = searchParams.toString();
  return apiRequest<CoursesResponse>(`/courses${query ? `?${query}` : ''}`);
}

export async function getCourseById(id: string): Promise<CourseDetail> {
  return apiRequest<CourseDetail>(`/courses/${id}`);
}

export async function completeLesson(lessonId: string, timeSpent: number): Promise<void> {
  await apiRequest('/activities', {
    method: 'POST',
    body: JSON.stringify({ lessonId, timeSpent }),
  });
}
