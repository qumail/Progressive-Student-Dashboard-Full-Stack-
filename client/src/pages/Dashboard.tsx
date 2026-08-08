import { useEffect, useState } from 'react';
import { getDashboard } from '../services/dashboard';
import { DashboardData } from '../types';
import { Header } from '../components/dashboard/Header';
import { StatsCards } from '../components/dashboard/StatsCards';
import { CourseProgressList } from '../components/dashboard/CourseProgressList';
import { TimeSpentTrendChart } from '../components/dashboard/TimeSpentTrendChart';
import { CompletionDonutChart } from '../components/dashboard/CompletionDonutChart';
import { ErrorAlert, LoadingSpinner } from '../components/common/UI';
import Recommendations from '../components/recommendations/Recommendations';

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getDashboard()
      .then(setData)
      .catch((err) => setError(err.message || 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner />;
  if (error) return <div className="p-8"><ErrorAlert message={error} /></div>;
  if (!data) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <StatsCards stats={data.stats} />

         {/* Recommendations */}
        <div className="mt-6">
          <Recommendations />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <CourseProgressList courses={data.courseProgress} />
          <CompletionDonutChart data={data.completionDistribution} />
        </div>

        <TimeSpentTrendChart data={data.activityTrend} />
      </main>
    </div>
  );
}
