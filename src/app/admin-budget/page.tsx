'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { fetchAllReports, fetchAllUsers, computeMetrics } from '@/lib/admin';
import type { ActivityReport } from '@/lib/reports';
import BudgetPerformanceChart from '@/components/BudgetPerformanceChart';

export default function AdminBudgetPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [reports, setReports] = useState<ActivityReport[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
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
          const [reportData, usersData] = await Promise.all([
            fetchAllReports(),
            fetchAllUsers(),
          ]);
          setReports(reportData);
          setAllUsers(usersData);
        } catch (error) {
          console.error('Unable to load budget data:', error);
        } finally {
          setLoadingData(false);
        }
      };
      loadData();
    }
  }, [loading, router, user]);

  const metrics = useMemo(() => {
    const reportMetrics = computeMetrics(reports);
    return {
      totalReports: reports.length,
      uniqueInstitutions: reportMetrics.activeInstitutions,
      activeMarketers: reportMetrics.activeMarketers,
      averageReportsPerMarketer: reportMetrics.activeMarketers ? (reports.length / reportMetrics.activeMarketers).toFixed(1) : '0.0',
    };
  }, [reports]);

  if (loading || loadingData) {
    return <div className="flex items-center justify-center h-screen bg-[#090b16]"><p className="text-slate-400">Loading budget...</p></div>;
  }

  return (
    <div className="min-h-screen bg-[#090b16] text-slate-100">
      <main className="flex-1 md:ml-[220px] pt-16 md:pt-0">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <div className="rounded-[32px] border border-slate-800 bg-slate-950/80 p-8 shadow-[0_25px_80px_rgba(0,0,0,0.35)]">
            <div className="mb-8">
              <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Budget management</p>
              <h1 className="mt-3 text-3xl font-semibold text-white">Funding and usage overview</h1>
              <p className="mt-2 text-sm text-slate-400">Budget insights based on report volume and engagement.</p>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <div className="rounded-[28px] border border-slate-800 bg-slate-900/80 p-6">
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Total report volume</p>
                <p className="mt-4 text-3xl font-semibold text-white">{metrics.totalReports}</p>
                <p className="mt-2 text-xs text-slate-500">Report-driven spending baseline</p>
              </div>
              <div className="rounded-[28px] border border-slate-800 bg-slate-900/80 p-6">
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Active institutions</p>
                <p className="mt-4 text-3xl font-semibold text-white">{metrics.uniqueInstitutions}</p>
                <p className="mt-2 text-xs text-slate-500">Institutions in the current period</p>
              </div>
              <div className="rounded-[28px] border border-slate-800 bg-slate-900/80 p-6">
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Reports / marketer</p>
                <p className="mt-4 text-3xl font-semibold text-sky-400">{metrics.averageReportsPerMarketer}</p>
                <p className="mt-2 text-xs text-slate-500">Average report count per active marketer</p>
              </div>
            </div>

            {/* Budget vs. Performance Scatter Plot Chart */}
            <BudgetPerformanceChart reports={reports} allUsers={allUsers} />
          </div>
        </div>
      </main>
    </div>
  );
}
