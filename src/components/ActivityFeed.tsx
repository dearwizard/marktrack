'use client';

export default function ActivityFeed({ items }: { items: { title: string; time: string; color?: string }[] }) {
  return (
    <div className="card p-5">
      <h3 className="heading-3 mb-3" style={{ color: 'var(--text-primary)' }}>Recent Activity</h3>
      <div className="space-y-3">
        {items.map((it, idx) => (
          <div key={idx} className="flex items-start gap-3">
            <div style={{ width: 10, height: 10, borderRadius: 9999, background: it.color || 'var(--accent)' }} />
            <div>
              <div style={{ color: 'var(--text-primary)' }}>{it.title}</div>
              <div className="text-xs" style={{ color: 'var(--text-secondary)' }}>{it.time}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
