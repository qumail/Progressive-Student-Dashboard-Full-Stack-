import { DashboardStats } from '../../types';
import { formatMinutes } from '../../utils/formatters';
import { Card } from '../common/UI';

interface StatsCardsProps {
  stats: DashboardStats;
}

export function StatsCards({ stats }: StatsCardsProps) {
  const cards = [
    {
      label: 'Completed Lessons',
      value: `${stats.completedLessons} / ${stats.totalLessons}`,
      sub: 'lessons finished',
    },
    {
      label: 'Total Time',
      value: formatMinutes(stats.totalTimeSpent),
      sub: 'learning time',
    },
    {
      label: 'Courses',
      value: String(stats.courseCount),
      sub: 'enrolled',
    },
    {
      label: 'Overall Progress',
      value: `${stats.overallProgress}%`,
      sub: 'across all courses',
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card key={card.label}>
          <p className="text-sm font-medium text-gray-500">{card.label}</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
          <p className="text-xs text-gray-400 mt-1">{card.sub}</p>
        </Card>
      ))}
    </div>
  );
}
