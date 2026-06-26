'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';
import ReportDetails from '@/components/ReportDetails';
import TargetsDashboard from '@/components/TargetsDashboard';
import { fetchAllReports, fetchAllUsers, computeMetrics } from '@/lib/admin';
import type { ActivityReport } from '@/lib/reports';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip as RechartsTooltip, Legend } from 'recharts';
import { AlertCircle, PieChart as PieIcon } from 'lucide-react';

function formatReportDate(dateVal: any) {
  if (!dateVal) return '—';
  if (typeof dateVal.toDate === 'function') {
    return dateVal.toDate().toLocaleDateString();
  }
  if (dateVal instanceof Date) {
    return dateVal.toLocaleDateString();
  }
  const d = new Date(dateVal);
  return isNaN(d.getTime()) ? '—' : d.toLocaleDateString();
}

export default function AdminDashboard() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [reports, setReports] = useState<ActivityReport[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [selectedReport, setSelectedReport] = useState<ActivityReport | null>(null);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
      return;
    }
    if (!loading && user?.role !== 'admin') {
      router.replace('/');
      return;
    }
    if (!loading && user?.role === 'admin') {
      const load = async () => {
        try {
          const [reportsData, usersData] = await Promise.all([fetchAllReports(), fetchAllUsers()]);
          setReports(reportsData);
          setAllUsers(usersData);
        } catch (error) {
          console.error('Unable to load admin dashboard data:', error);
        } finally {
          setLoadingData(false);
        }
      };
      load();
    }
  }, [loading, router, user]);

  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const metrics = useMemo(() => computeMetrics(reports), [reports]);

  const pieData = useMemo(() => {
    const counts: Record<string, number> = {};
    reports.forEach((report) => {
      const type = report.activity_type || 'Unknown / Unspecified';
      counts[type] = (counts[type] || 0) + 1;
    });
    return Object.entries(counts).map(([name, value]) => ({ name, value }));
  }, [reports]);

  const ACTIVITY_COLORS: Record<string, string> = {
    'Meetings with Institutes': '#10b981', // Emerald
    'Campaigns Conducted': '#6366f1', // Indigo
    'Participation in Conferences': '#f59e0b', // Amber
    'Meetings with Hospitals': '#f43f5e', // Rose
    'Follow up with Institutes': '#0ea5e9', // Sky Blue
    'Follow up with Hospitals': '#38bdf8', // Light Sky Blue
    'Unknown': '#64748b', // Slate
  };

  const getCellColor = (name: string, index: number) => {
    return ACTIVITY_COLORS[name] || ['#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#0ea5e9', '#64748b'][index % 6];
  };

  if (loading || loadingData) {
    return <div className="flex items-center justify-center h-screen bg-[#090b16]"><p className="text-slate-400">Loading dashboard…</p></div>;
  }

  const marketerNames = allUsers.reduce((acc, cur) => {
    acc[cur.uid] = cur.full_name || cur.email;
    return acc;
  }, {} as Record<string, string>);

  return (
    <div className="min-h-screen bg-[#090b16] text-slate-100">
      <main className="mx-auto min-h-screen max-w-7xl px-6 py-12">
        <div className="rounded-[32px] border border-slate-800 bg-slate-950/80 p-10 shadow-[0_25px_80px_rgba(0,0,0,0.35)]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Admin Dashboard</p>
              <h1 className="mt-3 text-3xl font-semibold text-white">Welcome back{user?.full_name ? `, ${user.full_name}` : ''}</h1>
              <p className="mt-2 text-sm text-slate-400">Logged in as {user?.email} · Role: admin</p>
            </div>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-3">
            <div className="rounded-[28px] border border-slate-800 bg-slate-900/80 p-6">
              <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-400">Reports Today</p>
              <p className="mt-4 text-4xl font-semibold text-white">{metrics.reportsToday}</p>
            </div>
            <div className="rounded-[28px] border border-slate-800 bg-slate-900/80 p-6">
              <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-400">Active Institutions</p>
              <p className="mt-4 text-4xl font-semibold text-white">{metrics.activeInstitutions}</p>
            </div>
            <div className="rounded-[28px] border border-slate-800 bg-slate-900/80 p-6">
              <p className="text-sm font-medium uppercase tracking-[0.24em] text-slate-400">Active Marketers</p>
              <p className="mt-4 text-4xl font-semibold text-sky-400">{metrics.activeMarketers}</p>
            </div>
          </div>

          {/* MoM Target Metrics Section */}
          <div className="mt-10">
            <TargetsDashboard reports={reports} isAdmin={true} />
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {/* Recent Reports Section (takes 2/3 columns on large screens) */}
            <div className="lg:col-span-2 rounded-[28px] border border-slate-800 bg-slate-900/80 p-6 flex flex-col justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">Recent reports</h2>
                <p className="mt-2 text-sm text-slate-400">Click a row to view the complete report details.</p>

                {selectedReport ? (
                  <div className="mt-6">
                    <ReportDetails
                      report={selectedReport}
                      marketerName={marketerNames[selectedReport.user_id]}
                      onClose={() => setSelectedReport(null)}
                    />
                  </div>
                ) : (
                  <div className="mt-6 overflow-x-auto rounded-[24px] border border-slate-800 bg-slate-950/80">
                    <table className="min-w-full text-sm text-slate-300">
                      <thead>
                        <tr className="border-b border-slate-800 text-slate-400">
                          <th className="py-4 px-4 text-left font-semibold">Date</th>
                          <th className="py-4 px-4 text-left font-semibold">Marketer</th>
                          <th className="py-4 px-4 text-left font-semibold">Activity</th>
                          <th className="py-4 px-4 text-left font-semibold">Institution</th>
                          <th className="py-4 px-4 text-left font-semibold">Location</th>
                        </tr>
                      </thead>
                      <tbody>
                        {reports.slice(0, 6).map((report) => (
                          <tr
                            key={report.id}
                            className="cursor-pointer border-b border-slate-800 hover:bg-slate-900/70"
                            onClick={() => setSelectedReport(report)}
                          >
                            <td className="py-4 px-4 text-slate-400">
                              {formatReportDate(report.activity_date)}
                            </td>
                            <td className="py-4 px-4 font-medium text-white">
                              {marketerNames[report.user_id] || 'Unknown'}
                            </td>
                            <td className="py-4 px-4 text-slate-400">{report.activity_type || 'N/A'}</td>
                            <td className="py-4 px-4 text-slate-400">{report.institution || 'N/A'}</td>
                            <td className="py-4 px-4 text-slate-400">{report.location || 'N/A'}</td>
                          </tr>
                        ))}
                        {reports.length === 0 && (
                          <tr>
                            <td colSpan={5} className="py-6 px-4 text-center text-slate-500">
                              No reports available.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* Activities Pie Chart Card (takes 1/3 column on large screens) */}
            <div className="rounded-[28px] border border-slate-800 bg-slate-900/80 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <PieIcon className="w-5 h-5 text-indigo-400" />
                  <h2 className="text-xl font-semibold text-white">Reports by Activity</h2>
                </div>
                <p className="text-sm text-slate-400">Breakdown of submitted activities by type.</p>

                <div className="mt-6 relative h-[240px] w-full flex items-center justify-center">
                  {!isMounted ? (
                    <p className="text-sm text-slate-500 animate-pulse">Loading chart...</p>
                  ) : pieData.length === 0 ? (
                    <div className="flex flex-col items-center text-center text-slate-500 py-10">
                      <AlertCircle className="w-10 h-10 text-slate-700 mb-2" />
                      <p className="text-sm">No activity data found</p>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                      <PieChart>
                        <Pie
                          data={pieData}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={90}
                          paddingAngle={3}
                          dataKey="value"
                        >
                          {pieData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={getCellColor(entry.name, index)} />
                          ))}
                        </Pie>
                        <RechartsTooltip
                          contentStyle={{
                            backgroundColor: '#0f172a',
                            borderColor: '#334155',
                            borderRadius: '16px',
                            color: '#f8fafc',
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                </div>

                {/* Custom Vertical Legend / Category Descriptions */}
                {pieData.length > 0 && (
                  <div className="mt-6 border-t border-slate-800 pt-6 space-y-4">
                    {pieData.map((entry, index) => {
                      const color = getCellColor(entry.name, index);
                      const total = reports.length;
                      const percentage = total > 0 ? Math.round((entry.value / total) * 100) : 0;
                      return (
                        <div key={entry.name} className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-3">
                            <span
                              className="w-3 h-3 rounded-full flex-shrink-0 animate-pulse"
                              style={{
                                backgroundColor: color,
                                boxShadow: `0 0 8px ${color}66`,
                              }}
                            />
                            <span className="text-slate-300 font-medium">{entry.name}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-white font-semibold">{entry.value}</span>
                            <span className="text-xs text-slate-500 font-medium">({percentage}%)</span>
                          </div>
                        </div>
                      );
                    })}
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
