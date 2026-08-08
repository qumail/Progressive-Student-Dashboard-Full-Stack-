import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip } from 'recharts';
import { CompletionDistribution } from '../../types';
import { Card } from '../common/UI';

interface CompletionDonutChartProps {
  data: CompletionDistribution;
}

const COLORS = ['#22c55e', '#3b82f6', '#d1d5db'];

export function CompletionDonutChart({ data }: CompletionDonutChartProps) {
  const chartData = [
    { name: 'Completed', value: data.completed },
    { name: 'In Progress', value: data.inProgress },
    { name: 'Not Started', value: data.notStarted },
  ].filter((d) => d.value > 0);

  const total = data.completed + data.inProgress + data.notStarted;

  return (
    <Card>
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Completion Distribution</h2>
      {total === 0 ? (
        <p className="text-gray-500 text-sm py-8 text-center">No courses enrolled</p>
      ) : (
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={chartData}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={100}
              paddingAngle={3}
              dataKey="value"
            >
              {chartData.map((_, index) => (
                <Cell key={index} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(value: number) => [`${value} courses`, 'Count']} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      )}
    </Card>
  );
}
