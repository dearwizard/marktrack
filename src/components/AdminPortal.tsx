"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Timestamp } from "firebase/firestore";
import { useAuth } from "@/components/AuthProvider";
import ReportDetails from "@/components/ReportDetails";
import {
  fetchAllReports,
  fetchAllUsers,
  computeMetrics,
  filterReports,
} from "@/lib/admin";
import type { ActivityReport } from "@/lib/reports";
import type { AppUser } from "@/lib/auth";

interface AdminPortalProps {
  user: AppUser;
}

export default function AdminPortal({ user }: AdminPortalProps) {
  const { logout } = useAuth();
  const router = useRouter();
  const [allReports, setAllReports] = useState<ActivityReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<ActivityReport | null>(null);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [searchPlace, setSearchPlace] = useState("");
  const [selectedMarketer, setSelectedMarketer] = useState<string | null>(null);
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [loadingAdmin, setLoadingAdmin] = useState(true);

  useEffect(() => {
    async function loadAdminData() {
      if (!user || user.role !== "admin") {
        setLoadingAdmin(false);
        return;
      }

      try {
        const reports = await fetchAllReports();
        const users = await fetchAllUsers();
        setAllReports(reports);
        setAllUsers(users);
      } catch (err) {
        console.error("Failed to load admin data:", err);
      } finally {
        setLoadingAdmin(false);
      }
    }
    loadAdminData();
  }, [user]);

  const metrics = useMemo(() => computeMetrics(allReports), [allReports]);

  const filteredReports = useMemo(
    () =>
      filterReports(
        allReports,
        searchPlace,
        selectedMarketer,
        startDate ? new Date(startDate) : null,
        endDate ? new Date(endDate) : null
      ),
    [allReports, searchPlace, selectedMarketer, startDate, endDate]
  );

  const marketerNames = useMemo(
    () =>
      allUsers.reduce(
        (acc, user) => {
          acc[user.uid] = user.full_name || user.email;
          return acc;
        },
        {} as Record<string, string>
      ),
    [allUsers]
  );

  if (loadingAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090b16] text-slate-300">
        <p className="text-base">Loading admin dashboard…</p>
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090b16] text-slate-300">
        <div className="rounded-[32px] border border-slate-800 bg-slate-950/90 p-12 text-center shadow-[0_25px_80px_rgba(0,0,0,0.35)]">
          <p className="text-base font-semibold text-white">Access denied</p>
          <p className="mt-2 text-sm text-slate-400">
            You do not have permission to view this page.
          </p>
        </div>
      </div>
    );
  }

  return (
    <main className="mx-auto min-h-screen max-w-7xl px-6 py-12 bg-[#090b16] text-slate-100">
      <div className="rounded-[32px] border border-slate-800 bg-slate-950/80 p-10 shadow-[0_25px_80px_rgba(0,0,0,0.35)]">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Admin Dashboard</p>
            <h1 className="mt-3 text-3xl font-semibold text-white">Welcome back, {user.full_name}</h1>
            <p className="mt-2 text-sm text-slate-400">
              Logged in as {user.email} · Role: {user.role}
            </p>
          </div>

          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push("/login");
            }}
            className="rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Sign out
          </button>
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

        <div className="mt-10 rounded-[28px] border border-slate-800 bg-slate-900/80 p-6">
          <h2 className="text-xl font-semibold text-white">Filter & search reports</h2>
          <p className="mt-2 text-sm text-slate-400">
            Search by institution, marketer, or date range.
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="text-sm font-medium text-slate-300">Search institution</span>
              <input
                type="text"
                value={searchPlace}
                onChange={(e) => setSearchPlace(e.target.value)}
                placeholder="Search…"
                className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-300">Marketer</span>
              <select
                value={selectedMarketer || ""}
                onChange={(e) => setSelectedMarketer(e.target.value || null)}
                className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
              >
                <option value="">All marketers</option>
                {allUsers
                  .filter((u) => u.role === "marketer")
                  .map((user) => (
                    <option key={user.uid} value={user.uid}>
                      {user.full_name || user.email}
                    </option>
                  ))}
              </select>
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-300">Start date</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
              />
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-300">End date</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
              />
            </label>
          </div>

          <button
            type="button"
            onClick={() => {
              setSearchPlace("");
              setSelectedMarketer(null);
              setStartDate("");
              setEndDate("");
            }}
            className="mt-4 text-sm font-medium text-sky-300 hover:text-white"
          >
            Clear all filters
          </button>
        </div>

        <div className="mt-10 rounded-[28px] border border-slate-800 bg-slate-900/80 p-6">
          <h2 className="text-xl font-semibold text-white">All reports ({filteredReports.length})</h2>

          {filteredReports.length === 0 ? (
            <div className="mt-6 rounded-[28px] border border-dashed border-slate-700 bg-slate-950/70 p-6 text-center text-sm text-slate-400">
              No reports match your filters.
            </div>
          ) : selectedReport ? (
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
                    <th className="text-left py-3 px-4 font-semibold">Date</th>
                    <th className="text-left py-3 px-4 font-semibold">Marketer</th>
                    <th className="text-left py-3 px-4 font-semibold">Activity</th>
                    <th className="text-left py-3 px-4 font-semibold">Institution</th>
                    <th className="text-left py-3 px-4 font-semibold">Location</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredReports.map((report) => (
                    <tr
                      key={report.id}
                      className="cursor-pointer border-b border-slate-800 hover:bg-slate-900/70"
                      onClick={() => setSelectedReport(report)}
                    >
                      <td className="py-4 px-4 text-slate-400">
                        {report.activity_date instanceof Timestamp
                          ? report.activity_date.toDate().toLocaleDateString()
                          : new Date(report.activity_date as any).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-4 font-medium text-white">
                        {marketerNames[report.user_id] || "Unknown"}
                      </td>
                      <td className="py-4 px-4 text-slate-400">{report.activity_type}</td>
                      <td className="py-4 px-4 text-slate-400">{report.institution}</td>
                      <td className="py-4 px-4 text-slate-400">{report.location}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
