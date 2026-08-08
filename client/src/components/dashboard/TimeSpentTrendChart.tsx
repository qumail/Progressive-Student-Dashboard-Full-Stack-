import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { ActivityTrendPoint } from '../../types';
import { formatDate } from '../../utils/formatters';
import { Card } from '../common/UI';

interface TimeSpentTrendChartProps {
  data: ActivityTrendPoint[];
}

export function TimeSpentTrendChart({ data }: TimeSpentTrendChartProps) {
  const chartData = data.map((d) => ({
    ...d,
    label: formatDate(d.date),
  }));

  return (
    <Card>
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Learning Trend</h2>
      {chartData.length === 0 ? (
        <p className="text-gray-500 text-sm py-8 text-center">No activity data yet</p>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="label" tick={{ fontSize: 12 }} stroke="#9ca3af" />
            <YAxis tick={{ fontSize: 12 }} stroke="#9ca3af" unit="m" />
            <Tooltip
              formatter={(value: number) => [`${value} min`, 'Time Spent']}
              labelFormatter={(label) => `Date: ${label}`}
            />
            <Line
              type="monotone"
              dataKey="timeSpent"
              stroke="#2563eb"
              strokeWidth={2}
              dot={{ r: 3, fill: '#2563eb' }}
              activeDot={{ r: 5 }}
            />
          </LineChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}
