import { apiRequest } from './api';
import {
  RecommendationsData,
} from '../types';

export async function getRecommendations(): Promise<RecommendationsData> {
  const data = await apiRequest<RecommendationsData>(
    '/recommendations'
  );

  return data;
}