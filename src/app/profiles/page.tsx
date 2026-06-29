'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import AppShell from '@/components/AppShell';
import ProfilesSection from '@/components/ProfilesSection';

export default function ProfilesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#090b16]">
        <p className="text-slate-400">Loading profiles...</p>
      </div>
    );
  }

  return (
    <AppShell>
      <ProfilesSection />
    </AppShell>
  );
}
