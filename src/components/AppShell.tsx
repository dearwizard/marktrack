'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import Sidebar from './Sidebar';
import Header from './Header';
import { auth } from '@/lib/firebase';
import { useAuth } from '@/components/AuthProvider';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isAdmin } = useAuth();
  const [userEmail, setUserEmail] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((u) => {
      setUserEmail(u?.email || '');
    });
    return () => unsub();
  }, []);

  const showSidebar =
    pathname?.startsWith('/marketer') ||
    pathname?.startsWith('/admin') ||
    pathname?.startsWith('/dashboard') ||
    pathname?.startsWith('/profiles');
  const role = pathname?.startsWith('/admin')
    ? 'admin'
    : pathname?.startsWith('/marketer')
    ? 'marketer'
    : isAdmin
    ? 'admin'
    : 'marketer';

  return (
    <div className="min-h-screen">
      {showSidebar && (
        <Header onToggleSidebar={() => setSidebarOpen((prev) => !prev)} />
      )}
      <div className={`flex ${showSidebar ? 'pt-16 md:pt-0' : ''}`}>
        {showSidebar && (
          <Sidebar
            role={role as 'marketer' | 'admin'}
            userEmail={userEmail}
            mobileOpen={sidebarOpen}
            onMobileClose={() => setSidebarOpen(false)}
          />
        )}
        <main className={`flex-1 min-h-screen ${showSidebar ? 'md:pl-[220px]' : ''}`}>
          {children}
        </main>
      </div>
    </div>
  );
}
