import { apiRequest } from './api';
import { DashboardData } from '../types';

export async function getDashboard(): Promise<DashboardData> {
  return apiRequest<DashboardData>('/dashboard');
}
