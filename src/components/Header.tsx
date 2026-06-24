'use client';

import { Menu } from 'lucide-react';

export default function Header({ title, onToggleSidebar }: { title?: string; onToggleSidebar: () => void; }) {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-30 border-b md:hidden"
      style={{ background: 'var(--bg-primary)', borderBottomColor: 'var(--border)' }}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        <div className="text-lg font-semibold text-[color:var(--text-primary)]">MarkTrack</div>

        <button
          onClick={onToggleSidebar}
          className="p-2 rounded-md transition-colors md:hidden"
          style={{ color: 'var(--text-secondary)' }}
          aria-label="Open menu"
        >
          <Menu className="w-5 h-5" />
        </button>
      </div>
    </header>
  );
}
