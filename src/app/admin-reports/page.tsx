'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Timestamp } from 'firebase/firestore';
import { useAuth } from '@/components/AuthProvider';
import { fetchAllUsers, subscribeToReports, filterReports } from '@/lib/admin';
import ReportDetails from '@/components/ReportDetails';
import type { ActivityReport } from '@/lib/reports';

function formatDate(value: unknown) {
  if (value instanceof Timestamp) return value.toDate().toLocaleDateString();
  if (typeof value === 'string' || value instanceof Date) return new Date(value).toLocaleDateString();
  return '—';
}

function getStatus(value: unknown) {
  const date = value instanceof Timestamp ? value.toDate() : new Date(value as any);
  if (Number.isNaN(date.getTime())) return 'Submitted';
  const ageDays = (Date.now() - date.getTime()) / (1000 * 60 * 60 * 24);
  return ageDays < 2 ? 'New' : 'Submitted';
}

export default function AdminReportsPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [reports, setReports] = useState<ActivityReport[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [selectedReport, setSelectedReport] = useState<ActivityReport | null>(null);

  // Search & Filter States
  const [searchPlace, setSearchPlace] = useState('');
  const [selectedMarketer, setSelectedMarketer] = useState<string | null>(null);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
      return;
    }
    if (!loading && user && user.role !== 'admin') {
      router.replace('/login');
      return;
    }
    if (!loading && user?.role === 'admin') {
      let unsubscribe: (() => void) | null = null;
      (async () => {
        try {
          const usersData = await fetchAllUsers();
          setAllUsers(usersData);
          unsubscribe = subscribeToReports((reportsData) => setReports(reportsData));
        } catch (error) {
          console.error(error);
        } finally {
          setLoadingData(false);
        }
      })();

      return () => {
        if (unsubscribe) unsubscribe();
      };
    }
  }, [loading, router, user]);

  const marketerNames = useMemo(
    () =>
      allUsers.reduce((acc, current) => {
        acc[current.uid] = current.full_name || current.email;
        return acc;
      }, {} as Record<string, string>),
    [allUsers]
  );

  const filteredReports = useMemo(
    () =>
      filterReports(
        reports,
        searchPlace,
        selectedMarketer,
        startDate ? new Date(startDate) : null,
        endDate ? new Date(endDate) : null
      ),
    [reports, searchPlace, selectedMarketer, startDate, endDate]
  );

  if (loading || loadingData) {
    return <div className="flex items-center justify-center h-screen bg-[#090b16]"><p className="text-slate-400">Loading reports…</p></div>;
  }

  return (
    <div className="min-h-screen bg-[#090b16] text-slate-100">
      <main className="flex-1 md:ml-[220px] pt-16 md:pt-0">
        <div className="mx-auto max-w-7xl px-6 py-10">
          <div className="rounded-[32px] border border-slate-800 bg-slate-950/80 p-8 shadow-[0_25px_80px_rgba(0,0,0,0.35)]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Reports</p>
                <h1 className="mt-3 text-3xl font-semibold text-white">Review marketer submissions</h1>
                <p className="mt-2 text-sm text-slate-400">Review all reports coming from the field.</p>
              </div>
            </div>

            {/* Filter & Search Section */}
            {!selectedReport && (
              <div className="mt-8 rounded-[24px] border border-slate-800 bg-slate-900/40 p-6">
                <h2 className="text-lg font-semibold text-white">Filter & search reports</h2>
                <p className="mt-1 text-xs text-slate-400">Search by institution name, marketer, or submission date range.</p>

                <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  <div className="space-y-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Search institution</span>
                    <input
                      type="text"
                      value={searchPlace}
                      onChange={(e) => setSearchPlace(e.target.value)}
                      placeholder="Search name…"
                      className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-slate-100 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/20"
                    />
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Marketer</span>
                    <select
                      value={selectedMarketer || ''}
                      onChange={(e) => setSelectedMarketer(e.target.value || null)}
                      className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-slate-100 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/20"
                    >
                      <option value="">All marketers</option>
                      {allUsers
                        .filter((u) => u.role === 'marketer')
                        .map((u) => (
                          <option key={u.uid} value={u.uid}>
                            {u.full_name || u.email}
                          </option>
                        ))}
                    </select>
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">Start Date</span>
                    <input
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-slate-100 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/20"
                    />
                  </div>

                  <div className="space-y-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">End Date</span>
                    <input
                      type="date"
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-2.5 text-sm text-slate-100 outline-none focus:border-sky-500 focus:ring-1 focus:ring-sky-500/20"
                    />
                  </div>
                </div>

                <div className="mt-4 flex justify-between items-center">
                  <button
                    type="button"
                    onClick={() => {
                      setSearchPlace('');
                      setSelectedMarketer(null);
                      setStartDate('');
                      setEndDate('');
                    }}
                    className="text-xs font-semibold text-sky-400 hover:text-white transition"
                  >
                    Clear all filters
                  </button>
                  {filteredReports.length !== reports.length && (
                    <span className="text-xs text-slate-500">
                      Showing {filteredReports.length} of {reports.length} reports
                    </span>
                  )}
                </div>
              </div>
            )}

            {selectedReport ? (
              <div className="mt-10">
                <ReportDetails
                  report={selectedReport}
                  marketerName={marketerNames[selectedReport.user_id]}
                  onClose={() => setSelectedReport(null)}
                />
              </div>
            ) : (
              <div className="mt-10 overflow-x-auto rounded-[28px] border border-slate-800 bg-slate-900/80 p-4">
                <table className="min-w-full text-left text-sm text-slate-300">
                  <thead>
                    <tr className="border-b border-slate-700 text-slate-400">
                      <th className="px-4 py-3 font-semibold">Marketer</th>
                      <th className="px-4 py-3 font-semibold">Activity</th>
                      <th className="px-4 py-3 font-semibold">Institution</th>
                      <th className="px-4 py-3 font-semibold">Date</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredReports.map((report) => (
                      <tr key={report.id} className="cursor-pointer border-b border-slate-800 hover:bg-slate-800/70" onClick={() => setSelectedReport(report)}>
                        <td className="px-4 py-3">{marketerNames[report.user_id] || report.user_id}</td>
                        <td className="px-4 py-3">{report.activity_type}</td>
                        <td className="px-4 py-3">{report.institution}</td>
                        <td className="px-4 py-3">{formatDate(report.submitted_at)}</td>
                        <td className="px-4 py-3">
                          <span className="rounded-full bg-slate-800 px-3 py-1 text-xs text-slate-300">
                            {getStatus(report.submitted_at)}
                          </span>
                        </td>
                      </tr>
                    ))}
                    {filteredReports.length === 0 && (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-slate-400">
                          No reports found matching your filters.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
