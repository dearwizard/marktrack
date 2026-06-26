'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { fetchAllReports, fetchAllUsers, computeMetrics } from '@/lib/admin';
import type { ActivityReport } from '@/lib/reports';
import { Timestamp } from 'firebase/firestore';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
} from 'recharts';

export default function AdminAnalyticsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [reports, setReports] = useState<ActivityReport[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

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
          const [reportData, userData] = await Promise.all([fetchAllReports(), fetchAllUsers()]);
          setReports(reportData);
          setUsers(userData);
        } catch (error) {
          console.error('Unable to load analytics data:', error);
        } finally {
          setLoadingData(false);
        }
      };
      loadData();
    }
  }, [loading, router, user]);

  const metrics = useMemo(() => ({
    reportsToday: computeMetrics(reports).reportsToday,
    activeInstitutions: computeMetrics(reports).activeInstitutions,
    activeMarketers: computeMetrics(reports).activeMarketers,
    totalReports: reports.length,
    totalUsers: users.length,
  }), [reports, users]);

  const submissionTrendData = useMemo(() => {
    const data: { date: string; submissions: number }[] = [];
    const now = new Date();
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    // Generate trend array for the last 30 days
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const dateStr = `${monthNames[d.getMonth()]} ${d.getDate()}`;
      data.push({
        date: dateStr,
        submissions: 0,
      });
    }

    // Populate submissions
    reports.forEach((report) => {
      let rDate: Date;
      if (report.submitted_at) {
        rDate = report.submitted_at instanceof Timestamp
          ? report.submitted_at.toDate()
          : new Date(report.submitted_at as any);
      } else if (report.activity_date) {
        rDate = report.activity_date instanceof Timestamp
          ? report.activity_date.toDate()
          : new Date(report.activity_date as any);
      } else {
        return;
      }

      if (isNaN(rDate.getTime())) return;

      const dateStr = `${monthNames[rDate.getMonth()]} ${rDate.getDate()}`;
      const entry = data.find((item) => item.date === dateStr);
      if (entry) {
        entry.submissions += 1;
      }
    });

    return data;
  }, [reports]);

  if (loading || loadingData) {
    return <div className="flex items-center justify-center h-screen bg-[#090b16]"><p className="text-slate-400">Loading analytics…</p></div>;
  }

  return (
    <div className="min-h-screen bg-[#090b16] text-slate-100">
      <main className="flex-1 md:ml-[220px] pt-16 md:pt-0">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <div className="rounded-[32px] border border-slate-800 bg-slate-950/80 p-8 shadow-[0_25px_80px_rgba(0,0,0,0.35)]">
            <div className="mb-8">
              <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Performance analytics</p>
              <h1 className="mt-3 text-3xl font-semibold text-white">System performance at a glance</h1>
              <p className="mt-2 text-sm text-slate-400">Insights for the admin control room.</p>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              <div className="rounded-[28px] border border-slate-800 bg-slate-900/80 p-6">
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Reports today</p>
                <p className="mt-4 text-3xl font-semibold text-white">{metrics.reportsToday}</p>
                <p className="mt-2 text-xs text-slate-500">Recent field submissions</p>
              </div>
              <div className="rounded-[28px] border border-slate-800 bg-slate-900/80 p-6">
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Active users</p>
                <p className="mt-4 text-3xl font-semibold text-white">{metrics.totalUsers}</p>
                <p className="mt-2 text-xs text-slate-500">Registered system users</p>
              </div>
              <div className="rounded-[28px] border border-slate-800 bg-slate-900/80 p-6">
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Total reports</p>
                <p className="mt-4 text-3xl font-semibold text-sky-400">{metrics.totalReports}</p>
                <p className="mt-2 text-xs text-slate-500">All submitted reports</p>
              </div>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-2">
              <div className="rounded-[28px] border border-slate-800 bg-slate-900/80 p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Submission trend</h3>
                <p className="text-sm text-slate-400">Last 30 days</p>
                <div className="mt-6 h-56 w-full">
                  {!isMounted ? (
                    <div className="w-full h-full flex items-center justify-center">
                      <p className="text-sm text-slate-500 animate-pulse">Loading trend chart...</p>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                      <AreaChart data={submissionTrendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                        <defs>
                          <linearGradient id="submissionsTrendColor" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#818cf8" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#818cf8" stopOpacity={0.0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#2d3148" opacity={0.3} />
                        <XAxis dataKey="date" stroke="#9ca3af" fontSize={11} tickLine={false} />
                        <YAxis stroke="#9ca3af" fontSize={11} tickLine={false} allowDecimals={false} />
                        <RechartsTooltip
                          contentStyle={{
                            backgroundColor: '#0f172a',
                            borderColor: '#334155',
                            borderRadius: '16px',
                            color: '#f8fafc',
                          }}
                        />
                        <Area type="monotone" dataKey="submissions" name="Submissions" stroke="#818cf8" strokeWidth={2} fillOpacity={1} fill="url(#submissionsTrendColor)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
              <div className="rounded-[28px] border border-slate-800 bg-slate-900/80 p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Campaign outcomes</h3>
                <p className="text-sm text-slate-400">Student engagement and report activity</p>
                <div className="mt-6 space-y-4">
                  <div className="rounded-2xl bg-slate-950/80 p-4">
                    <div className="flex items-center justify-between text-sm text-slate-400">
                      <span>Active institutions</span>
                      <span className="text-white">{metrics.activeInstitutions}</span>
                    </div>
                  </div>
                  <div className="rounded-2xl bg-slate-950/80 p-4">
                    <div className="flex items-center justify-between text-sm text-slate-400">
                      <span>Active marketers</span>
                      <span className="text-white">{metrics.activeMarketers}</span>
                    </div>
                  </div>
                  <div className="rounded-2xl bg-slate-950/80 p-4">
                    <div className="flex items-center justify-between text-sm text-slate-400">
                      <span>Reports per marketer</span>
                      <span className="text-white">{metrics.totalUsers ? (metrics.totalReports / metrics.totalUsers).toFixed(1) : '0.0'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
