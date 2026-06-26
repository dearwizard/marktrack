'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { fetchAllReports, computeMetrics } from '@/lib/admin';
import type { ActivityReport } from '@/lib/reports';

export default function AdminDashboardPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [reports, setReports] = useState<ActivityReport[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
      return;
    }
    if (!loading && user?.role !== 'admin') {
      router.replace('/login');
      return;
    }
    if (!loading && user?.role === 'admin') {
      const loadData = async () => {
        try {
          const allReports = await fetchAllReports();
          setReports(allReports);
        } catch (error) {
          console.error('Unable to load reports:', error);
        } finally {
          setLoadingData(false);
        }
      };
      loadData();
    }
  }, [loading, router, user]);

  const metrics = useMemo(() => computeMetrics(reports), [reports]);

  if (loading || loadingData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090b16]"><p className="text-slate-400">Loading dashboard…</p></div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090b16] text-slate-100">
      <main className="flex-1 md:ml-[220px] pt-16 md:pt-0">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <div className="rounded-[32px] border border-slate-800 bg-slate-950/80 p-8 shadow-[0_25px_80px_rgba(0,0,0,0.35)]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Admin dashboard</p>
                <h1 className="mt-3 text-3xl font-semibold text-white">Overview of active reporting</h1>
                <p className="mt-2 text-sm text-slate-400">Monitor daily submissions and activity at a glance.</p>
              </div>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-[28px] border border-slate-800 bg-slate-900/80 p-6">
                <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-400">Reports today</p>
                <p className="mt-4 text-4xl font-semibold text-white">{metrics.reportsToday}</p>
                <p className="mt-2 text-xs text-slate-500">Submissions in the last 24 hours</p>
              </div>
              <div className="rounded-[28px] border border-slate-800 bg-slate-900/80 p-6">
                <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-400">Active institutions</p>
                <p className="mt-4 text-4xl font-semibold text-white">{metrics.activeInstitutions}</p>
                <p className="mt-2 text-xs text-slate-500">Institutions touched by marketers</p>
              </div>
              <div className="rounded-[28px] border border-slate-800 bg-slate-900/80 p-6">
                <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-400">Active marketers</p>
                <p className="mt-4 text-4xl font-semibold text-sky-400">{metrics.activeMarketers}</p>
                <p className="mt-2 text-xs text-slate-500">Markers who submitted reports</p>
              </div>
              <div className="rounded-[28px] border border-slate-800 bg-slate-900/80 p-6">
                <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-400">Total reports</p>
                <p className="mt-4 text-4xl font-semibold text-white">{reports.length}</p>
                <p className="mt-2 text-xs text-slate-500">Total report records in Firestore</p>
              </div>
            </div>

            <div className="mt-10 rounded-[28px] border border-slate-800 bg-slate-900/80 p-6">
              <h2 className="text-xl font-semibold text-white">Recent report activity</h2>
              <p className="mt-2 text-sm text-slate-400">Latest submitted reports from marketers.</p>
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {reports.slice(0, 4).map((report) => (
                  <div key={report.id} className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
                    <p className="text-sm text-slate-400">{report.activity_type}</p>
                    <p className="mt-2 text-lg font-semibold text-white">{report.institution}</p>
                    <p className="mt-1 text-sm text-slate-500">{new Date(report.submitted_at instanceof Date ? report.submitted_at : report.submitted_at.toDate()).toLocaleDateString()}</p>
                  </div>
                ))}
                {reports.length === 0 && (
                  <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4 text-slate-400">
                    No reports available.
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
