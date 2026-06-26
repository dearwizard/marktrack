'use client';

import { useEffect, useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { auth } from '@/lib/firebase';
import { fetchReportsForUser, type ActivityReport } from '@/lib/reports';
import DonutChart from './DonutChart';
import LineChartArea from './LineChartArea';
import ActivityFeed from './ActivityFeed';
import TargetsDashboard from './TargetsDashboard';
import { AlertCircle } from 'lucide-react';

export default function MarketerDashboard() {
  const router = useRouter();
  const [userEmail, setUserEmail] = useState('');
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState<ActivityReport[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setUserEmail(user?.email || '');
      if (user) {
        const load = async () => {
          try {
            const fetched = await fetchReportsForUser(user.uid);
            setReports(fetched);
          } catch (error) {
            console.error('Error fetching marketer dashboard data:', error);
          } finally {
            setLoadingData(false);
          }
        };
        load();
      } else {
        setReports([]);
        setLoadingData(false);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const [isMounted, setIsMounted] = useState(false);
  useEffect(() => {
    setIsMounted(true);
  }, []);

  const monthlyCount = useMemo(() => {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    return reports.filter((r) => {
      let date: Date | null = null;
      if (r.submitted_at) {
        if (typeof r.submitted_at.toDate === 'function') {
          date = r.submitted_at.toDate();
        } else if (r.submitted_at instanceof Date) {
          date = r.submitted_at;
        } else {
          date = new Date(r.submitted_at as any);
        }
      }
      return date && date >= thirtyDaysAgo;
    }).length.toString();
  }, [reports]);

  const avgCostString = useMemo(() => {
    const reportsWithCost = reports.filter((r) => {
      const cost = Number(r.cost_of_visit);
      return !isNaN(cost) && cost > 0;
    });
    if (reportsWithCost.length === 0) return '₹0';
    const totalCost = reportsWithCost.reduce((sum, r) => sum + Number(r.cost_of_visit), 0);
    const avg = Math.round(totalCost / reportsWithCost.length);
    return `₹${avg.toLocaleString('en-IN')}`;
  }, [reports]);

  const reportCards = [
    { title: 'My Total Reports', value: reports.length.toString(), subtitle: 'All-time submissions' },
    { title: 'Monthly Form Submissions', value: monthlyCount, subtitle: 'Last 30 days' },
    { title: 'Avg Cost per Visit', value: avgCostString, subtitle: 'Across visits with cost' },
  ];

  const donutData = useMemo(() => {
    const counts: Record<string, number> = {};
    reports.forEach((r) => {
      const cat = r.activity_type || 'Unknown';
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [reports]);

  const lineData = useMemo(() => {
    const dayCounts = [0, 0, 0, 0, 0, 0, 0]; // Sun=0, Mon=1, etc.
    reports.forEach((r) => {
      let date: Date | null = null;
      const dateVal = r.submitted_at || r.activity_date;
      if (dateVal) {
        if (typeof dateVal.toDate === 'function') {
          date = dateVal.toDate();
        } else if (dateVal instanceof Date) {
          date = dateVal;
        } else {
          date = new Date(dateVal as any);
        }
      }
      if (date && !isNaN(date.getTime())) {
        const day = date.getDay();
        console.log(`[DEBUG] Report: ${r.id}, dateVal:`, dateVal, `parsed Date:`, date.toString(), `day index:`, day, `day name:`, ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][day]);
        dayCounts[day]++;
      }
    });
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const result = days.map((name, index) => ({ name, value: dayCounts[index] }));
    console.log(`[DEBUG] Final lineData:`, JSON.stringify(result));
    return result;
  }, [reports]);

  const activity = useMemo(() => {
    const ACTIVITY_COLORS: Record<string, string> = {
      'Meetings with Institutes': '#10b981', // Emerald
      'Campaigns Conducted': '#6366f1', // Indigo
      'Campaigns conducted': '#6366f1', // Indigo
      'Participation in Conferences': '#f59e0b', // Amber
      'Participation in conferences': '#f59e0b', // Amber
      'Meetings with Hospitals': '#f43f5e', // Rose
      'Follow up with Institutes': '#0ea5e9', // Sky Blue
      'Follow up with Hospitals': '#38bdf8', // Light Sky Blue
      'Unknown': '#64748b', // Slate
    };

    return reports.slice(0, 5).map((r) => {
      const dateVal = r.activity_date || r.submitted_at;
      let date: Date | null = null;
      if (dateVal) {
        if (typeof (dateVal as any).toDate === 'function') {
          date = (dateVal as any).toDate();
        } else if (dateVal instanceof Date) {
          date = dateVal;
        } else {
          date = new Date(dateVal as any);
        }
      }

      let timeStr = '';
      if (date && !isNaN(date.getTime())) {
        const now = new Date();
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) {
          timeStr = 'Just now';
        } else if (diffMins < 60) {
          timeStr = `${diffMins} min ago`;
        } else if (diffHours < 24) {
          timeStr = `${diffHours} hr ago`;
        } else if (diffDays === 1) {
          timeStr = 'Yesterday';
        } else if (diffDays < 7) {
          timeStr = `${diffDays} days ago`;
        } else {
          timeStr = date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
        }
      }

      const inst = r.institution || r.extra_fields?.conferenceName || r.extra_fields?.hospitalName || 'field';
      const color = ACTIVITY_COLORS[r.activity_type] || '#64748b';

      return {
        title: `${r.activity_type} at ${inst}`,
        time: timeStr,
        color: color,
      };
    });
  }, [reports]);

  if (loading || loadingData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090b16]">
        <p className="text-sm text-slate-400">Loading dashboard…</p>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-[#090b16] text-slate-100">
      <div className="mx-auto max-w-[1280px] px-6 pb-16 pt-20 md:px-10">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.32em] text-slate-500">Dashboard</p>
            <h1 className="mt-3 text-4xl font-semibold text-white">
              Welcome back{userEmail ? `, ${userEmail}` : ''}
            </h1>
          </div>
          <div className="rounded-full border border-slate-800 bg-slate-950/70 px-4 py-2 text-sm text-slate-400">
            Marketer Workspace
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {reportCards.map((card) => (
            <div
              key={card.title}
              className="rounded-[28px] border border-slate-800 bg-slate-950/70 p-6 shadow-[0_20px_80px_rgba(15,23,42,0.35)]"
            >
              <p className="text-sm uppercase tracking-[0.28em] text-slate-400">{card.title}</p>
              <p className="mt-5 text-4xl font-semibold text-white">{card.value}</p>
              {card.subtitle && <p className="mt-2 text-sm text-slate-500">{card.subtitle}</p>}
            </div>
          ))}
        </div>

        {/* Expected vs. Achieved Targets Section */}
        <div className="mt-6">
          <TargetsDashboard reports={reports} isAdmin={false} />
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-6">
            <div className="rounded-[28px] border border-slate-800 bg-slate-950/70 p-6 shadow-[0_20px_80px_rgba(15,23,42,0.35)]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-white">My Reports by Activity</h2>
                  <p className="mt-1 text-sm text-slate-500">View your reports by category</p>
                </div>
                <span className="rounded-full bg-slate-800 px-3 py-1 text-xs uppercase tracking-[0.24em] text-slate-400">
                  Live
                </span>
              </div>
              <div className="mt-6 h-[320px] relative flex items-center justify-center">
                {!isMounted ? (
                  <p className="text-sm text-slate-500 animate-pulse">Loading chart...</p>
                ) : donutData.length === 0 ? (
                  <div className="flex flex-col items-center text-center text-slate-500 py-10">
                    <AlertCircle className="w-10 h-10 text-slate-700 mb-2" />
                    <p className="text-sm">No activity data found</p>
                  </div>
                ) : (
                  <DonutChart data={donutData} />
                )}
              </div>
            </div>

            <div className="rounded-[28px] border border-slate-800 bg-slate-950/70 p-6 shadow-[0_20px_80px_rgba(15,23,42,0.35)]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-white">Submissions by Day of Week</h2>
                  <p className="mt-1 text-sm text-slate-500">Weekly submissions data</p>
                </div>
                <span className="rounded-full bg-slate-800 px-3 py-1 text-xs uppercase tracking-[0.24em] text-slate-400">
                  Weekly
                </span>
              </div>
              <div className="mt-6 h-[320px] relative flex items-center justify-center">
                {!isMounted ? (
                  <p className="text-sm text-slate-500 animate-pulse">Loading chart...</p>
                ) : (
                  <LineChartArea data={lineData} />
                )}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-[28px] border border-slate-800 bg-slate-950/70 p-6 shadow-[0_20px_80px_rgba(15,23,42,0.35)]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-white">Recent Activity</h2>
                  <p className="mt-1 text-sm text-slate-500">Your latest updates</p>
                </div>
              </div>
              <div className="mt-6">
                {activity.length === 0 ? (
                  <p className="text-sm text-slate-500 py-4 text-center">No recent activities found.</p>
                ) : (
                  <ActivityFeed items={activity} />
                )}
              </div>
            </div>

            <div className="rounded-[28px] border border-slate-800 bg-slate-950/70 p-6 shadow-[0_20px_80px_rgba(15,23,42,0.35)]">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl font-semibold text-white">Quick Actions</h2>
                <button
                  onClick={() => router.push('/marketer-reports')}
                  className="rounded-full bg-sky-600 px-4 py-2 text-sm text-white hover:bg-sky-700 transition"
                >
                  + New Report
                </button>
              </div>
              <div className="mt-5 space-y-3 text-sm text-slate-400">
                <p>Filter reports by activity type, date, or keyword.</p>
                <p>Click a report to see details and edit entries.</p>
                <p>Use the sidebar to jump between dashboard, reports, and analytics.</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
