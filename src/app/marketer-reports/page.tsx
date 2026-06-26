'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import ActivityReportForm from '@/components/ActivityReportForm';

export default function MarketerReportsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
      return;
    }
    if (!loading && user?.role === 'admin') {
      router.replace('/login');
      return;
    }
  }, [loading, user, router]);

  if (loading || !user || user.role === 'admin') {
    return (
      <div className="flex items-center justify-center h-screen bg-[#090b16]">
        <p className="text-slate-400">Loading reports...</p>
      </div>
    );
  }

  return (
    <div>
      <ActivityReportForm />
    </div>
  );
}
