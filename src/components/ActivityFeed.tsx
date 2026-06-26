'use client';

export default function ActivityFeed({ items }: { items: { title: string; time: string; color?: string }[] }) {
  return (
    <div className="space-y-4">
      {items.map((it, idx) => (
        <div key={idx} className="flex items-start gap-3">
          <div 
            className="mt-1.5 flex-shrink-0"
            style={{ width: 8, height: 8, borderRadius: 9999, background: it.color || 'var(--accent)' }} 
          />
          <div>
            <div className="text-sm font-medium text-slate-200">{it.title}</div>
            <div className="text-xs text-slate-500 mt-1">{it.time}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
