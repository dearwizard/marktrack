'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import { fetchReportsForUser, type ActivityReport } from '@/lib/reports';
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

export default function MarketerAnalyticsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [reports, setReports] = useState<ActivityReport[]>([]);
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
    if (!loading && user?.role === 'admin') {
      router.replace('/admin-analytics');
      return;
    }
    if (!loading && user) {
      const loadData = async () => {
        try {
          const fetched = await fetchReportsForUser(user.uid);
          setReports(fetched);
        } catch (error) {
          console.error('Unable to load marketer analytics:', error);
        } finally {
          setLoadingData(false);
        }
      };
      loadData();
    }
  }, [loading, router, user]);

  const metrics = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    let reportsToday = 0;
    let monthlySubmissions = 0;

    reports.forEach((r) => {
      let rDate: Date;
      if (r.submitted_at) {
        rDate = r.submitted_at instanceof Timestamp
          ? r.submitted_at.toDate()
          : new Date(r.submitted_at as any);
      } else if (r.activity_date) {
        rDate = r.activity_date instanceof Timestamp
          ? r.activity_date.toDate()
          : new Date(r.activity_date as any);
      } else {
        return;
      }

      if (isNaN(rDate.getTime())) return;

      if (rDate >= today) {
        reportsToday++;
      }
      if (rDate >= thirtyDaysAgo) {
        monthlySubmissions++;
      }
    });

    return {
      reportsToday,
      monthlySubmissions,
      totalReports: reports.length,
    };
  }, [reports]);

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

  const categoryBreakdown = useMemo(() => {
    const counts: Record<string, number> = {};
    reports.forEach((r) => {
      const type = r.activity_type || 'Unknown';
      counts[type] = (counts[type] || 0) + 1;
    });

    const total = reports.length || 1;
    return Object.entries(counts).map(([name, count]) => ({
      name,
      count,
      percentage: Math.round((count / total) * 100),
    })).sort((a, b) => b.count - a.count);
  }, [reports]);

  if (loading || loadingData) {
    return (
      <div className="flex items-center justify-center h-screen bg-[#090b16]">
        <p className="text-slate-400">Loading analytics…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090b16] text-slate-100">
      <main className="mx-auto max-w-7xl px-6 py-10">
        <div className="rounded-[32px] border border-slate-800 bg-slate-950/80 p-8 shadow-[0_25px_80px_rgba(0,0,0,0.35)]">
          <div className="mb-8">
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Performance analytics</p>
            <h1 className="mt-3 text-3xl font-semibold text-white">My Field Performance</h1>
            <p className="mt-2 text-sm text-slate-400">Insights from your submitted field reports.</p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-[28px] border border-slate-800 bg-slate-900/80 p-6">
              <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Reports Today</p>
              <p className="mt-4 text-3xl font-semibold text-white">{metrics.reportsToday}</p>
              <p className="mt-2 text-xs text-slate-500">Today's submissions</p>
            </div>
            <div className="rounded-[28px] border border-slate-800 bg-slate-900/80 p-6">
              <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Monthly Submissions</p>
              <p className="mt-4 text-3xl font-semibold text-white">{metrics.monthlySubmissions}</p>
              <p className="mt-2 text-xs text-slate-500">In the last 30 days</p>
            </div>
            <div className="rounded-[28px] border border-slate-800 bg-slate-900/80 p-6">
              <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Total Submissions</p>
              <p className="mt-4 text-3xl font-semibold text-sky-400">{metrics.totalReports}</p>
              <p className="mt-2 text-xs text-slate-500">All-time marketer logs</p>
            </div>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            <div className="rounded-[28px] border border-slate-800 bg-slate-900/80 p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white mb-2">Reports Trend</h3>
                <p className="text-sm text-slate-400 mb-6">Your daily submission rate over the last 30 days</p>
                <div className="h-56 w-full">
                  {!isMounted ? (
                    <div className="w-full h-full flex items-center justify-center">
                      <p className="text-sm text-slate-500 animate-pulse">Loading trend chart...</p>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                      <AreaChart data={submissionTrendData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                        <defs>
                          <linearGradient id="marketerTrendColor" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.4} />
                            <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0.0} />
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
                        <Area type="monotone" dataKey="submissions" name="Submissions" stroke="#0ea5e9" strokeWidth={2} fillOpacity={1} fill="url(#marketerTrendColor)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </div>

            <div className="rounded-[28px] border border-slate-800 bg-slate-900/80 p-6">
              <h3 className="text-lg font-semibold text-white mb-2">Category Breakdown</h3>
              <p className="text-sm text-slate-400 mb-6">Distribution of your reports by activity type</p>
              
              <div className="space-y-4 max-h-56 overflow-y-auto pr-2">
                {categoryBreakdown.map((item) => (
                  <div key={item.name} className="rounded-2xl bg-slate-950/80 p-4 border border-slate-900">
                    <div className="flex items-center justify-between text-sm mb-2">
                      <span className="font-medium text-slate-300">{item.name}</span>
                      <span className="text-sky-400 font-semibold">{item.count} reports ({item.percentage}%)</span>
                    </div>
                    <div className="w-full bg-slate-800 rounded-full h-2">
                      <div
                        className="bg-sky-500 h-2 rounded-full transition-all duration-500"
                        style={{ width: `${item.percentage}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
                {categoryBreakdown.length === 0 && (
                  <p className="text-sm text-slate-500 text-center py-8">No reports submitted yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
