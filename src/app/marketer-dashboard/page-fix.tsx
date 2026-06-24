'use client';

import { useEffect, useState } from 'react';
import { auth } from '@/lib/firebase';
import DonutChart from '@/components/DonutChart';
import LineChartArea from '@/components/LineChartArea';
import ActivityFeed from '@/components/ActivityFeed';

export default function MarketerDashboardPage() {
  const [userEmail, setUserEmail] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = auth.onAuthStateChanged((user) => {
      setUserEmail(user?.email || '');
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090b16]">
        <p className="text-sm text-slate-400">Loading dashboard…</p>
      </div>
    );
  }

  const reportCards = [
    { title: 'My Total Reports', value: '6', subtitle: 'My total reports' },
    { title: 'Monthly Form Submissions', value: '4', subtitle: 'Monthly form submissions' },
    { title: 'Avg Cost per Visit', value: '₹688', subtitle: 'Average cost per visit' },
  ];

  const donutData = [
    { name: 'Meetings with Institutes', value: 10 },
    { name: 'Follow up with Institutes', value: 6 },
    { name: 'Campaigns Conducted', value: 8 },
    { name: 'Participation in Conferences', value: 4 },
  ];

  const lineData = [
    { name: 'Sun', value: 0 },
    { name: 'Mon', value: 1 },
    { name: 'Tue', value: 0 },
    { name: 'Wed', value: 2 },
    { name: 'Thu', value: 0 },
    { name: 'Fri', value: 2 },
    { name: 'Sat', value: 0 },
  ];

  const activity = [
    { title: 'Ran campaign at FISAT', time: '31 min ago', color: '#60a5fa' },
    { title: 'Ran campaign at CUSAT', time: '32 min ago', color: '#818cf8' },
    { title: 'Attended conference at dfsof', time: '2d ago', color: '#f59e0b' },
    { title: 'Visited BMH', time: '3d ago', color: '#fb7185' },
  ];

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
            <div key={card.title} className="rounded-[28px] border border-slate-800 bg-slate-950/70 p-6 shadow-[0_20px_80px_rgba(15,23,42,0.35)]">
              <p className="text-sm uppercase tracking-[0.28em] text-slate-400">{card.title}</p>
              <p className="mt-5 text-4xl font-semibold text-white">{card.value}</p>
              <p className="mt-2 text-sm text-slate-500">{card.subtitle}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-6">
            <div className="rounded-[28px] border border-slate-800 bg-slate-950/70 p-6 shadow-[0_20px_80px_rgba(15,23,42,0.35)]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-white">My Reports by Activity</h2>
                  <p className="mt-1 text-sm text-slate-500">4 personal reports across all categories</p>
                </div>
                <span className="rounded-full bg-slate-800 px-3 py-1 text-xs uppercase tracking-[0.24em] text-slate-400">
                  Live
                </span>
              </div>
              <div className="mt-6 h-[320px]">
                <DonutChart data={donutData} />
              </div>
            </div>

            <div className="rounded-[28px] border border-slate-800 bg-slate-950/70 p-6 shadow-[0_20px_80px_rgba(15,23,42,0.35)]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-white">Submissions by Day of Week</h2>
                  <p className="mt-1 text-sm text-slate-500">4 reports — live data</p>
                </div>
                <span className="rounded-full bg-slate-800 px-3 py-1 text-xs uppercase tracking-[0.24em] text-slate-400">
                  Weekly
                </span>
              </div>
              <div className="mt-6 h-[320px]">
                <LineChartArea data={lineData} />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="rounded-[28px] border border-slate-800 bg-slate-950/70 p-6 shadow-[0_20px_80px_rgba(15,23,42,0.35)]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-white">Recent Activity</h2>
                  <p className="mt-1 text-sm text-slate-500">Latest updates from your field work</p>
                </div>
              </div>
              <div className="mt-6">
                <ActivityFeed items={activity} />
              </div>
            </div>

            <div className="rounded-[28px] border border-slate-800 bg-slate-950/70 p-6 shadow-[0_20px_80px_rgba(15,23,42,0.35)]">
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-xl font-semibold text-white">Quick Actions</h2>
                <button className="rounded-full bg-slate-800 px-4 py-2 text-sm text-white hover:bg-slate-700 transition">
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
