'use client';

import { ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';

const COLORS = ['#6366f1', '#14b8a6', '#fb7185', '#f59e0b', '#8b5cf6'];

export default function DonutChart({ data }: { data: { name: string; value: number }[] }) {
  const total = data.reduce((s, d) => s + d.value, 0);

  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-3">
        <h3 className="heading-3" style={{ color: 'var(--text-primary)' }}>My Reports by Activity</h3>
        <div className="muted-label">{data.length} personal reports</div>
      </div>
      <div style={{ height: 260 }}>
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={70} outerRadius={100} paddingAngle={4}>
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Legend verticalAlign="bottom" height={36} />
          </PieChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-3 text-sm text-[color:var(--text-secondary)]">Total: {total}</div>
    </div>
  );
}
