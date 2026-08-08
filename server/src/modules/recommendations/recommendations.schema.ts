export const RecommendationTypes = {
  CONTINUE_COURSE: 'CONTINUE_COURSE',
  START_COURSE: 'START_COURSE',
  RETURN_TO_COURSE: 'RETURN_TO_COURSE',
} as const;

export type RecommendationType =
  (typeof RecommendationTypes)[keyof typeof RecommendationTypes];

export interface Recommendation {
  type: RecommendationType;
  title: string;
  description: string;
  courseId: string;
  lessonId: string;
  priority: number;
}