'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Timestamp } from 'firebase/firestore';
import { fetchExpectedTargets, saveExpectedTargets, type TargetsData, type MonthlyTarget } from '@/lib/targets';
import type { ActivityReport } from '@/lib/reports';
import { Target, Edit3, Save, X, Trophy, TrendingUp, CheckCircle2, AlertCircle, Building2, Hospital } from 'lucide-react';

interface TargetsDashboardProps {
  reports: ActivityReport[];
  isAdmin: boolean;
}

export default function TargetsDashboard({ reports, isAdmin }: TargetsDashboardProps) {
  const [expectedTargetsInstitutes, setExpectedTargetsInstitutes] = useState<TargetsData | null>(null);
  const [expectedTargetsHospitals, setExpectedTargetsHospitals] = useState<TargetsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'institutes' | 'hospitals'>('institutes');
  
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editCategory, setEditCategory] = useState<'institutes' | 'hospitals'>('institutes');
  const [editFormDataInstitutes, setEditFormDataInstitutes] = useState<TargetsData | null>(null);
  const [editFormDataHospitals, setEditFormDataHospitals] = useState<TargetsData | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  // Generate a dynamic list of 5 months: current month + next 4 months
  const monthsList = useMemo(() => {
    const list = [];
    const now = new Date();
    for (let i = 0; i < 5; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleDateString(undefined, { month: 'short' }); // e.g. "Jun", "Jul"
      const fullLabel = d.toLocaleDateString(undefined, { month: 'short', year: 'numeric' }); // e.g. "Jun 2026"
      list.push({
        key,
        label,
        fullLabel,
        monthNum: d.getMonth(),
        year: d.getFullYear(),
      });
    }
    return list;
  }, []);

  // Load expected targets
  useEffect(() => {
    const loadTargets = async () => {
      try {
        const [inst, hosp] = await Promise.all([
          fetchExpectedTargets('institutes'),
          fetchExpectedTargets('hospitals'),
        ]);
        setExpectedTargetsInstitutes(inst);
        setExpectedTargetsHospitals(hosp);
        setEditFormDataInstitutes(inst);
        setEditFormDataHospitals(hosp);
      } catch (err) {
        console.error('Error fetching targets:', err);
      } finally {
        setLoading(false);
      }
    };
    loadTargets();
  }, []);

  // Helper: compute reach for a report
  const getReportReach = (report: ActivityReport): number => {
    const type = report.activity_type || '';
    if (type === 'Meetings with Institutes') {
      return parseFloat(report.number_of_final_year_students) || 0;
    } else if (type === 'Campaigns Conducted') {
      const extra = report.extra_fields || {};
      return parseFloat(extra.studentsRegistered || extra.studentsAttended || '0') || 0;
    } else if (type === 'Participation in Conferences') {
      const extra = report.extra_fields || {};
      return parseFloat(extra.registrations || extra.participants || extra.footFalls || '0') || 0;
    } else if (type === 'Meetings with Hospitals') {
      const extra = report.extra_fields || {};
      return parseFloat(extra.beds || extra.employees || '0') || 0;
    } else {
      return parseFloat(report.number_of_final_year_students) || 0;
    }
  };

  // Compute achieved monthly statistics for Institutes
  const achievedStatsInstitutes = useMemo(() => {
    const monthlyData: Record<string, { reach: number; reports: number }> = {};
    monthsList.forEach((m) => {
      monthlyData[m.key] = { reach: 0, reports: 0 };
    });

    reports.forEach((report) => {
      const type = report.activity_type || '';
      const isInstitute = type.includes('Institute') || type === 'Campaigns Conducted' || type === 'Participation in Conferences';
      if (!isInstitute) return;

      let reportDate: Date | null = null;
      if (report.activity_date) {
        if (typeof report.activity_date.toDate === 'function') {
          reportDate = report.activity_date.toDate();
        } else if (report.activity_date instanceof Date) {
          reportDate = report.activity_date;
        } else {
          reportDate = new Date(report.activity_date as any);
        }
      }

      if (reportDate && !isNaN(reportDate.getTime())) {
        const monthKey = `${reportDate.getFullYear()}-${String(reportDate.getMonth() + 1).padStart(2, '0')}`;
        if (monthlyData[monthKey]) {
          monthlyData[monthKey].reports++;
          monthlyData[monthKey].reach += getReportReach(report);
        }
      }
    });

    return monthlyData;
  }, [reports, monthsList]);

  // Compute achieved monthly statistics for Hospitals
  const achievedStatsHospitals = useMemo(() => {
    const monthlyData: Record<string, { reach: number; reports: number }> = {};
    monthsList.forEach((m) => {
      monthlyData[m.key] = { reach: 0, reports: 0 };
    });

    reports.forEach((report) => {
      const type = report.activity_type || '';
      const isHospital = type.includes('Hospital');
      if (!isHospital) return;

      let reportDate: Date | null = null;
      if (report.activity_date) {
        if (typeof report.activity_date.toDate === 'function') {
          reportDate = report.activity_date.toDate();
        } else if (report.activity_date instanceof Date) {
          reportDate = report.activity_date;
        } else {
          reportDate = new Date(report.activity_date as any);
        }
      }

      if (reportDate && !isNaN(reportDate.getTime())) {
        const monthKey = `${reportDate.getFullYear()}-${String(reportDate.getMonth() + 1).padStart(2, '0')}`;
        if (monthlyData[monthKey]) {
          monthlyData[monthKey].reports++;
          monthlyData[monthKey].reach += getReportReach(report);
        }
      }
    });

    return monthlyData;
  }, [reports, monthsList]);

  const handleEditOpen = () => {
    if (expectedTargetsInstitutes && expectedTargetsHospitals) {
      setEditFormDataInstitutes(JSON.parse(JSON.stringify(expectedTargetsInstitutes)));
      setEditFormDataHospitals(JSON.parse(JSON.stringify(expectedTargetsHospitals)));
      setEditCategory(activeTab);
      setIsEditModalOpen(true);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editFormDataInstitutes || !editFormDataHospitals) return;

    try {
      setIsSaving(true);
      await Promise.all([
        saveExpectedTargets('institutes', editFormDataInstitutes),
        saveExpectedTargets('hospitals', editFormDataHospitals),
      ]);
      setExpectedTargetsInstitutes(editFormDataInstitutes);
      setExpectedTargetsHospitals(editFormDataHospitals);
      setIsEditModalOpen(false);
    } catch (err) {
      console.error('Error saving targets:', err);
      alert('Failed to save targets. Verify your permissions.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleFieldChange = (category: 'institutes' | 'hospitals', monthKey: string, field: keyof MonthlyTarget, value: string) => {
    const parsedVal = Math.max(0, parseInt(value) || 0);
    if (category === 'institutes') {
      setEditFormDataInstitutes((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          [monthKey]: {
            ...(prev[monthKey] ?? { reach: 0, reports: 0 }),
            [field]: parsedVal,
          },
        };
      });
    } else {
      setEditFormDataHospitals((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          [monthKey]: {
            ...(prev[monthKey] ?? { reach: 0, reports: 0 }),
            [field]: parsedVal,
          },
        };
      });
    }
  };

  const renderTargetTables = (
    categoryName: 'institutes' | 'hospitals',
    expectedTargets: TargetsData,
    achievedStats: Record<string, { reach: number; reports: number }>
  ) => {
    const labelPrefix = categoryName === 'institutes' ? 'Institutes' : 'Hospitals';
    const isInstitutes = categoryName === 'institutes';
    const badgeColor = isInstitutes
      ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
      : 'bg-rose-500/10 border-rose-500/20 text-rose-400';

    return (
      <div className="space-y-6">
        {/* Table 1: Expected Targets */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{labelPrefix} Expected Target (Set by Admin)</span>
            <span className={`text-[10px] px-2.5 py-0.5 rounded-full border font-semibold uppercase tracking-wider ${badgeColor}`}>Plan</span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-900 bg-slate-950/40">
            <table className="min-w-full text-center border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900/60 border-b border-slate-900 text-slate-400 font-bold uppercase tracking-wider">
                  <th className="px-4 py-3.5 text-left text-slate-500 font-semibold w-36">Metric</th>
                  {monthsList.map((m) => (
                    <th key={m.key} className="px-4 py-3.5" title={m.fullLabel}>{m.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/40 font-medium text-slate-350">
                <tr className="hover:bg-slate-900/10">
                  <td className="px-4 py-3 text-left font-semibold text-slate-400">Expected Reach</td>
                  {monthsList.map((m) => {
                    const target = expectedTargets[m.key]?.reach ?? 0;
                    return (
                      <td key={m.key} className="px-4 py-3 font-semibold text-slate-200">
                        {target.toLocaleString()}
                      </td>
                    );
                  })}
                </tr>
                <tr className="hover:bg-slate-900/10">
                  <td className="px-4 py-3 text-left font-semibold text-slate-400">Expected Reports</td>
                  {monthsList.map((m) => {
                    const target = expectedTargets[m.key]?.reports ?? 0;
                    return (
                      <td key={m.key} className="px-4 py-3 font-semibold text-slate-200">
                        {target}
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Divider matching MoM Numbers header from image */}
        <div className="py-2.5 px-4 bg-slate-900/80 border border-slate-850 rounded-2xl text-center">
          <span className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">
            Month on Month (MoM) Numbers
          </span>
        </div>

        {/* Table 2: Achieved Targets */}
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">{labelPrefix} Achieved Target (Marketer Accomplishments)</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-semibold uppercase tracking-wider">Achieved</span>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-900 bg-slate-950/40">
            <table className="min-w-full text-center border-collapse text-xs">
              <thead>
                <tr className="bg-slate-900/60 border-b border-slate-900 text-slate-400 font-bold uppercase tracking-wider">
                  <th className="px-4 py-3.5 text-left text-slate-500 font-semibold w-36">Metric</th>
                  {monthsList.map((m) => (
                    <th key={m.key} className="px-4 py-3.5" title={m.fullLabel}>{m.label}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-900/40 font-medium text-slate-350">
                {/* Achieved Reach */}
                <tr className="hover:bg-slate-900/10">
                  <td className="px-4 py-3.5 text-left font-semibold text-slate-400">Achieved Reach</td>
                  {monthsList.map((m) => {
                    const achieved = achievedStats[m.key]?.reach ?? 0;
                    const expected = expectedTargets[m.key]?.reach ?? 0;
                    const pct = expected > 0 ? Math.min(100, Math.round((achieved / expected) * 100)) : 0;
                    return (
                      <td key={m.key} className="px-4 py-3.5 space-y-1">
                        <div className="font-bold text-sky-400">{achieved.toLocaleString()}</div>
                        <div className="text-[9px] text-slate-500">({pct}% of expected)</div>
                      </td>
                    );
                  })}
                </tr>
                {/* Achieved Reports */}
                <tr className="hover:bg-slate-900/10">
                  <td className="px-4 py-3.5 text-left font-semibold text-slate-400">Achieved Reports</td>
                  {monthsList.map((m) => {
                    const achieved = achievedStats[m.key]?.reports ?? 0;
                    const expected = expectedTargets[m.key]?.reports ?? 0;
                    const pct = expected > 0 ? Math.min(100, Math.round((achieved / expected) * 100)) : 0;
                    return (
                      <td key={m.key} className="px-4 py-3.5 space-y-1">
                        <div className="font-bold text-indigo-400">{achieved}</div>
                        <div className="text-[9px] text-slate-500">({pct}% of expected)</div>
                      </td>
                    );
                  })}
                </tr>
                {/* Monthly Status Summary */}
                <tr className="hover:bg-slate-900/10 bg-slate-900/10">
                  <td className="px-4 py-3.5 text-left font-semibold text-slate-400">Status</td>
                  {monthsList.map((m) => {
                    const expected = expectedTargets[m.key] ?? { reach: 0, reports: 0 };
                    const achieved = achievedStats[m.key] ?? { reach: 0, reports: 0 };
                    const reachMet = achieved.reach >= expected.reach;
                    const reportsMet = achieved.reports >= expected.reports;

                    if (expected.reach === 0 && expected.reports === 0) {
                      return <td key={m.key} className="px-4 py-3.5 text-slate-500 font-medium">—</td>;
                    }

                    if (reachMet && reportsMet) {
                      return (
                        <td key={m.key} className="px-4 py-3.5">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-[10px] font-bold">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Met</span>
                          </span>
                        </td>
                      );
                    }

                    if (achieved.reach > 0 || achieved.reports > 0) {
                      return (
                        <td key={m.key} className="px-4 py-3.5">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-500/10 border border-sky-500/25 text-sky-400 text-[10px] font-bold animate-pulse">
                            <TrendingUp className="w-3 h-3" />
                            <span>Active</span>
                          </span>
                        </td>
                      );
                    }

                    return (
                      <td key={m.key} className="px-4 py-3.5">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 text-slate-500 text-[10px] font-semibold">
                          <span>Pending</span>
                        </span>
                      </td>
                    );
                  })}
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  if (loading || !expectedTargetsInstitutes || !expectedTargetsHospitals) {
    return (
      <div className="rounded-[28px] border border-slate-800 bg-slate-950/70 p-6 text-center">
        <p className="text-slate-500 animate-pulse text-sm">Loading targets...</p>
      </div>
    );
  }

  return (
    <div className="fade-in rounded-[28px] border border-slate-800 bg-slate-950/70 p-6 shadow-[0_20px_80px_rgba(15,23,42,0.35)] space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-900 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg md:text-xl font-bold text-white tracking-wide">
              Month-on-Month Target Comparison
            </h2>
            <p className="text-xs text-slate-500">
              Admin expected metrics vs. real marketer achievements.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 self-end sm:self-auto">
          {/* Slides Selector Switch */}
          <div className="relative flex p-0.5 bg-slate-900 border border-slate-850 rounded-full w-48 text-[11px]">
            {/* Sliding background */}
            <div
              className="absolute top-0.5 bottom-0.5 bg-indigo-650 rounded-full transition-all duration-300 ease-out"
              style={{
                left: activeTab === 'institutes' ? '2px' : 'calc(50% + 1px)',
                width: 'calc(50% - 3px)',
              }}
            />
            <button
              type="button"
              onClick={() => setActiveTab('institutes')}
              className={`relative z-10 w-1/2 py-1 flex items-center justify-center gap-1 font-bold rounded-full transition-colors duration-250 uppercase tracking-wider ${
                activeTab === 'institutes' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Building2 className="w-3 h-3" />
              <span>Institutes</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('hospitals')}
              className={`relative z-10 w-1/2 py-1 flex items-center justify-center gap-1 font-bold rounded-full transition-colors duration-250 uppercase tracking-wider ${
                activeTab === 'hospitals' ? 'text-white' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Hospital className="w-3 h-3" />
              <span>Hospitals</span>
            </button>
          </div>

          {isAdmin && (
            <button
              onClick={handleEditOpen}
              className="flex items-center gap-1.5 px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-850 hover:border-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-semibold transition-all duration-200 cursor-pointer"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>Set Targets</span>
            </button>
          )}
        </div>
      </div>

      {/* Sliding Views Container */}
      <div className="relative overflow-hidden w-full">
        <div
          className="flex transition-transform duration-500 ease-in-out"
          style={{
            transform: activeTab === 'institutes' ? 'translateX(0%)' : 'translateX(-50%)',
            width: '200%',
          }}
        >
          {/* Slide 1: Institutes */}
          <div className="w-1/2 pr-2 overflow-hidden flex-shrink-0">
            {renderTargetTables('institutes', expectedTargetsInstitutes, achievedStatsInstitutes)}
          </div>

          {/* Slide 2: Hospitals */}
          <div className="w-1/2 pl-2 overflow-hidden flex-shrink-0">
            {renderTargetTables('hospitals', expectedTargetsHospitals, achievedStatsHospitals)}
          </div>
        </div>
      </div>

      {/* Admin Config Modal */}
      {isEditModalOpen && editFormDataInstitutes && editFormDataHospitals && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
          <form onSubmit={handleSave} className="w-full max-w-4xl rounded-[32px] border border-slate-800 bg-slate-950 p-8 shadow-2xl space-y-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-slate-900 pb-4">
              <div className="flex items-center gap-2.5">
                <Target className="w-5 h-5 text-indigo-400" />
                <div>
                  <h3 className="text-xl font-bold text-white">Configure Target Values</h3>
                  <p className="text-xs text-slate-500">Configure expected MoM targets for active rolling months.</p>
                </div>
              </div>

              {/* Selector inside Modal */}
              <div className="flex items-center gap-3">
                <div className="relative flex p-0.5 bg-slate-900 border border-slate-850 rounded-full w-48 text-[11px] self-start sm:self-auto">
                  {/* Sliding background */}
                  <div
                    className="absolute top-0.5 bottom-0.5 bg-indigo-650 rounded-full transition-all duration-300 ease-out"
                    style={{
                      left: editCategory === 'institutes' ? '2px' : 'calc(50% + 1px)',
                      width: 'calc(50% - 3px)',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setEditCategory('institutes')}
                    className={`relative z-10 w-1/2 py-1 flex items-center justify-center gap-1 font-bold rounded-full transition-colors duration-250 uppercase tracking-wider ${
                      editCategory === 'institutes' ? 'text-white' : 'text-slate-400'
                    }`}
                  >
                    <Building2 className="w-3 h-3" />
                    <span>Institutes</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditCategory('hospitals')}
                    className={`relative z-10 w-1/2 py-1 flex items-center justify-center gap-1 font-bold rounded-full transition-colors duration-250 uppercase tracking-wider ${
                      editCategory === 'hospitals' ? 'text-white' : 'text-slate-400'
                    }`}
                  >
                    <Hospital className="w-3 h-3" />
                    <span>Hospitals</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsEditModalOpen(false)}
                  className="flex items-center justify-center p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition-all cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Inputs based on selected editCategory */}
            <div className="grid gap-6 sm:grid-cols-2 md:grid-cols-3 max-h-[50vh] overflow-y-auto pr-2">
              {monthsList.map((m) => {
                const currentData = editCategory === 'institutes' ? editFormDataInstitutes : editFormDataHospitals;
                const target = currentData[m.key] ?? { reach: 0, reports: 0 };
                const labelName = editCategory === 'institutes' ? 'Institutes' : 'Hospitals';
                return (
                  <div key={m.key} className="rounded-2xl border border-slate-900 bg-slate-900/30 p-4 space-y-4">
                    <div className="text-xs font-bold text-white border-b border-slate-905 pb-1.5 uppercase tracking-wide flex justify-between">
                      <span>{m.label} {m.year}</span>
                      <span className="text-[10px] text-slate-500">{labelName}</span>
                    </div>
                    <div className="space-y-3">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                          Expected Reach
                        </label>
                        <input
                          type="number"
                          value={target.reach}
                          onChange={(e) => handleFieldChange(editCategory, m.key, 'reach', e.target.value)}
                          className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-white outline-none focus:border-indigo-500 text-sm"
                          min="0"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                          Expected Reports
                        </label>
                        <input
                          type="number"
                          value={target.reports}
                          onChange={(e) => handleFieldChange(editCategory, m.key, 'reports', e.target.value)}
                          className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-white outline-none focus:border-indigo-500 text-sm"
                          min="0"
                          required
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex gap-3 border-t border-slate-900 pt-5">
              <button
                type="submit"
                disabled={isSaving}
                className="flex-grow flex items-center justify-center gap-2 rounded-xl bg-indigo-650 hover:bg-indigo-700 disabled:opacity-40 text-white font-bold py-3 text-sm transition-all duration-200 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{isSaving ? 'Saving...' : 'Save Configuration'}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsEditModalOpen(false)}
                className="flex-grow rounded-xl border border-slate-800 bg-slate-900 text-slate-300 hover:text-white hover:bg-slate-800 font-bold py-3 text-sm transition-all duration-200 cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
