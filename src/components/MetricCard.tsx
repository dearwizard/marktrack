'use client';

export default function MetricCard({ title, value, icon, accent }: { title: string; value: string | number; icon?: React.ReactNode; accent?: string; }) {
  return (
    <div className="card p-5 flex flex-col justify-between" style={{ borderLeft: `4px solid ${accent || 'transparent'}` }}>
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="muted-label">{title}</p>
          <div className="mt-3 tabular-nums text-3xl font-semibold" style={{ color: 'var(--text-primary)' }}>{value}</div>
        </div>
        {icon && <div className="w-12 h-12 rounded-md flex items-center justify-center bg-[color:var(--accent-soft)]">{icon}</div>}
      </div>
    </div>
  );
}
