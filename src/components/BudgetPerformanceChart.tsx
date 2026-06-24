'use client';

import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Cell,
} from 'recharts';
import { Filter, Calendar, BarChart3, TrendingUp, AlertCircle, Coins, Users, CheckCircle, X } from 'lucide-react';
import type { ActivityReport } from '@/lib/reports';

interface ActivityCampaign {
  id: string;
  institution: string;
  activityType: string;
  category: 'Meetings with Institutes' | 'Campaigns Conducted' | 'Participation in Conferences' | 'Meetings with Hospitals' | 'Follow-ups';
  costOfVisit: number; // in USD (X-axis)
  reachCount: number; // Count of target metric (Y-axis)
  reachLabel: string; // e.g., "Final year students", "Students registered", etc.
  date: string; // YYYY-MM-DD
  location: string;
}

const ACTIVITY_CATEGORIES = {
  'Meetings with Institutes': {
    hex: '#10b981', // Emerald Green
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/30',
    text: 'text-emerald-400',
  },
  'Campaigns Conducted': {
    hex: '#6366f1', // Indigo
    bg: 'bg-indigo-500/10',
    border: 'border-indigo-500/30',
    text: 'text-indigo-400',
  },
  'Participation in Conferences': {
    hex: '#f59e0b', // Amber/Orange
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/30',
    text: 'text-amber-400',
  },
  'Meetings with Hospitals': {
    hex: '#f43f5e', // Rose/Red
    bg: 'bg-rose-500/10',
    border: 'border-rose-500/30',
    text: 'text-rose-400',
  },
  'Follow-ups': {
    hex: '#0ea5e9', // Sky Blue
    bg: 'bg-sky-500/10',
    border: 'border-sky-500/30',
    text: 'text-sky-400',
  },
};


// Custom Tooltip component
const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload as ActivityCampaign;
    const colors = ACTIVITY_CATEGORIES[data.category];
    const formattedDate = new Date(data.date).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });

    return (
      <div className="rounded-2xl border border-slate-800 bg-slate-950/95 p-4 shadow-2xl backdrop-blur-md text-sm min-w-[250px] transition-all duration-300">
        <div className="flex items-center justify-between gap-3 mb-2.5">
          <p className="font-semibold text-white truncate max-w-[150px]" title={data.institution}>
            {data.institution}
          </p>
          <span
            className={`px-2 py-0.5 rounded-full text-xs font-medium border ${colors.bg} ${colors.border} ${colors.text}`}
          >
            {data.category}
          </span>
        </div>
        
        <div className="space-y-1.5 text-slate-300">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400">Date of Visit:</span>
            <span className="font-medium text-slate-300">{formattedDate}</span>
          </div>
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400">Location:</span>
            <span className="font-medium text-slate-300">{data.location}</span>
          </div>
          <div className="flex justify-between items-center border-t border-slate-900 pt-1.5 mt-1.5">
            <span className="text-slate-400">Cost of Visit:</span>
            <span className="font-semibold text-emerald-400">₹{data.costOfVisit.toLocaleString('en-IN')}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-slate-400">{data.reachLabel}:</span>
            <span className="font-semibold text-sky-400">{data.reachCount.toLocaleString()}</span>
          </div>
          {data.reachCount > 0 && (
            <div className="flex justify-between items-center border-t border-slate-900 pt-1.5 mt-1.5">
              <span className="text-slate-400">Cost per Reach Unit:</span>
              <span className="font-semibold text-indigo-400">
                ₹{(data.costOfVisit / data.reachCount).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }
  return null;
};

interface BudgetPerformanceChartProps {
  reports?: ActivityReport[];
}

export default function BudgetPerformanceChart({ reports = [] }: BudgetPerformanceChartProps) {
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [hoveredPoint, setHoveredPoint] = useState<ActivityCampaign | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  // Dynamic campaign data mapping from real marketer report submissions
  const campaigns = useMemo<ActivityCampaign[]>(() => {
    if (!reports || reports.length === 0) {
      return [];
    }

    return reports
      .filter((report) => {
        // Filter out corrupted/empty reports
        if (!report.institution || !report.activity_type) {
          return false;
        }
        const rawCost = (report.cost_of_visit || '').replace(/[^0-9.]/g, '');
        const cost = parseFloat(rawCost) || 0;
        return cost > 0; // Filter out 0 cost reports as they don't have budget impact
      })
      .map((report) => {
        // Categorize report
        let category: ActivityCampaign['category'] = 'Meetings with Institutes';
        const type = report.activity_type || '';
        
        if (type === 'Meetings with Institutes') {
          category = 'Meetings with Institutes';
        } else if (type === 'Campaigns Conducted') {
          category = 'Campaigns Conducted';
        } else if (type === 'Participation in Conferences') {
          category = 'Participation in Conferences';
        } else if (type === 'Meetings with Hospitals') {
          category = 'Meetings with Hospitals';
        } else if (type.includes('Follow up')) {
          category = 'Follow-ups';
        } else {
          category = 'Meetings with Institutes';
        }

        // Parse Cost of Visit
        const rawCost = (report.cost_of_visit || '').replace(/[^0-9.]/g, '');
        const costOfVisit = parseFloat(rawCost) || 0;

        // Map reach metrics
        let reachCount = 0;
        let reachLabel = 'Reach';
        
        if (category === 'Meetings with Institutes') {
          reachCount = parseFloat(report.number_of_final_year_students) || 0;
          reachLabel = 'Final Year Students';
        } else if (category === 'Campaigns Conducted') {
          const extra = report.extra_fields || {};
          reachCount = parseFloat(extra.studentsRegistered || extra.studentsAttended || '0') || 0;
          reachLabel = 'Students Registered';
        } else if (category === 'Participation in Conferences') {
          const extra = report.extra_fields || {};
          reachCount = parseFloat(extra.registrations || extra.targetProfessionals || extra.participants || '0') || 0;
          reachLabel = 'Registrations';
        } else if (category === 'Meetings with Hospitals') {
          const extra = report.extra_fields || {};
          reachCount = parseFloat(extra.beds || extra.employees || '0') || 0;
          reachLabel = 'Beds';
        } else {
          // Follow-ups or generic
          const students = parseFloat(report.number_of_final_year_students);
          if (!isNaN(students) && students > 0) {
            reachCount = students;
            reachLabel = 'Students Reached';
          } else if (report.extra_fields) {
            const extra = report.extra_fields;
            reachCount = parseFloat(extra.studentsRegistered || extra.studentsAttended || '0') || 0;
            reachLabel = 'Engagement Reach';
          }
        }

        // Parse Activity Date
        let dateStr = '2026-06-23';
        if (report.activity_date) {
          try {
            const d = typeof report.activity_date.toDate === 'function'
              ? report.activity_date.toDate()
              : new Date(report.activity_date as any);
            if (!isNaN(d.getTime())) {
              dateStr = d.toISOString().split('T')[0];
            }
          } catch (e) {
            // ignore
          }
        }

        return {
          id: report.id,
          institution: report.institution,
          activityType: report.activity_type,
          category,
          costOfVisit,
          reachCount,
          reachLabel,
          date: dateStr,
          location: report.location || 'N/A',
        };
      });
  }, [reports]);

  // Filtered dataset
  const filteredCampaigns = useMemo(() => {
    return campaigns.filter((camp) => {
      const matchesCategory = categoryFilter === 'all' || camp.category === categoryFilter;
      
      let matchesDate = true;
      if (startDate) {
        matchesDate = matchesDate && camp.date >= startDate;
      }
      if (endDate) {
        matchesDate = matchesDate && camp.date <= endDate;
      }
      
      return matchesCategory && matchesDate;
    });
  }, [campaigns, startDate, endDate, categoryFilter]);

  // Real report aggregate metrics
  const metrics = useMemo(() => {
    if (filteredCampaigns.length === 0) {
      return { totalCost: 0, totalReach: 0, costPerReach: 0 };
    }
    const totalCost = filteredCampaigns.reduce((sum, c) => sum + c.costOfVisit, 0);
    const totalReach = filteredCampaigns.reduce((sum, c) => sum + c.reachCount, 0);
    const costPerReach = totalReach > 0 ? (totalCost / totalReach) : 0;
    
    return {
      totalCost,
      totalReach,
      costPerReach,
    };
  }, [filteredCampaigns]);

  return (
    <div className="fade-in mt-10 border-t border-slate-800 pt-8">
      {/* Header and Controls */}
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between mb-8">
        <div>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-400" />
            <h2 className="text-xl md:text-2xl font-bold text-white tracking-wide">
              Cost vs. Reach Analysis
            </h2>
          </div>
          <p className="mt-1 text-sm text-slate-400">
            Analysis plotting cost of marketer visits against total student/target engagement.
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Start Date */}
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-2xl px-3.5 py-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Start:</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-transparent text-sm text-slate-200 outline-none cursor-pointer font-medium border-none p-0 focus:ring-0 [color-scheme:dark]"
            />
          </div>

          {/* End Date */}
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-2xl px-3.5 py-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">End:</span>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-transparent text-sm text-slate-200 outline-none cursor-pointer font-medium border-none p-0 focus:ring-0 [color-scheme:dark]"
            />
          </div>

          {/* Clear Dates Button */}
          {(startDate || endDate) && (
            <button
              onClick={() => {
                setStartDate('');
                setEndDate('');
              }}
              className="flex items-center justify-center p-2 rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition-colors"
              title="Clear date filters"
            >
              <X className="w-4 h-4" />
            </button>
          )}

          {/* Activity Category Filter */}
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-2xl px-3 py-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-transparent text-sm text-slate-200 outline-none cursor-pointer pr-2 font-medium"
            >
              <option value="all">All Activities</option>
              {Object.keys(ACTIVITY_CATEGORIES).map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Grid containing Chart & Info Panel */}
      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        {/* Scatter Plot Container */}
        <div className="relative min-h-[250px] md:min-h-[300px] rounded-[24px] border border-slate-900 bg-slate-950/40 p-4 flex flex-col justify-center">
          {!isMounted ? (
            <div className="w-full h-[250px] md:h-[280px] flex items-center justify-center">
              <p className="text-sm text-slate-500 animate-pulse">Loading performance chart...</p>
            </div>
          ) : filteredCampaigns.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <AlertCircle className="w-12 h-12 text-slate-600 mb-4" />
              <h4 className="text-base font-semibold text-slate-400">No marketer reports found</h4>
              <p className="text-sm text-slate-500 mt-1 max-w-[250px]">
                Try widening your date range or selecting another activity filter.
              </p>
            </div>
          ) : (
            <div className="w-full h-[250px] md:h-[280px]">
              <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                <ScatterChart margin={{ top: 10, right: 10, bottom: 10, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" opacity={0.4} />
                  <XAxis
                    type="number"
                    dataKey="costOfVisit"
                    name="Cost of Visit"
                    unit=" INR"
                    stroke="#64748b"
                    fontSize={12}
                    tickLine={false}
                    axisLine={{ stroke: '#334155' }}
                    tickFormatter={(val) => `₹${val >= 1000 ? `${(val / 1000).toFixed(1)}k` : val}`}
                    label={{
                      value: 'Cost of Visit (₹ INR)',
                      position: 'bottom',
                      offset: 5,
                      fill: '#94a3b8',
                      fontSize: 13,
                      fontWeight: 500,
                    }}
                  />
                  <YAxis
                    type="number"
                    dataKey="reachCount"
                    name="Engagement Reach"
                    domain={['auto', 'auto']}
                    stroke="#64748b"
                    fontSize={12}
                    tickLine={false}
                    axisLine={{ stroke: '#334155' }}
                    tickFormatter={(val) => val.toLocaleString()}
                    label={{
                      value: 'Students / Reach (Count)',
                      angle: -90,
                      position: 'insideLeft',
                      offset: -5,
                      fill: '#94a3b8',
                      fontSize: 13,
                      fontWeight: 500,
                    }}
                  />
                  <RechartsTooltip content={<CustomTooltip />} cursor={{ strokeDasharray: '3 3', stroke: '#475569' }} />
                  
                  <Scatter
                    name="Activities"
                    data={filteredCampaigns}
                    animationDuration={600}
                    animationEasing="ease-out"
                  >
                    {filteredCampaigns.map((entry, index) => {
                      const colors = ACTIVITY_CATEGORIES[entry.category];
                      const isHovered = hoveredPoint?.id === entry.id;
                      return (
                        <Cell
                           key={`cell-${index}`}
                           fill={colors.hex}
                           stroke="#ffffff"
                           strokeWidth={isHovered ? 2.5 : 1}
                           r={isHovered ? 11 : 8.5}
                           className="cursor-pointer transition-all duration-300 hover:scale-125"
                           onMouseEnter={() => setHoveredPoint(entry)}
                           onMouseLeave={() => setHoveredPoint(null)}
                           style={{
                             filter: isHovered
                               ? `drop-shadow(0 0 10px ${colors.hex})`
                               : `drop-shadow(0 4px 6px rgba(0,0,0,0.5))`,
                             transition: 'all 0.2s ease-out',
                           }}
                        />
                      );
                    })}
                  </Scatter>
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Sidebar Info Card */}
        <div className="flex flex-col justify-between gap-6 rounded-[24px] border border-slate-800 bg-slate-900/40 p-6">
          <div className="space-y-6">
            <div>
              <h3 className="text-sm font-semibold uppercase tracking-[0.24em] text-slate-500">
                Activity Metrics
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                Real statistics derived from submitted marketer reports.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 lg:grid-cols-1">
              {/* Stat card 1 */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4">
                <p className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
                  <Coins className="w-3.5 h-3.5 text-emerald-400" />
                  Total Cost of Visits
                </p>
                <p className="text-2xl font-bold text-white mt-1.5">
                  ₹{metrics.totalCost.toLocaleString('en-IN')}
                </p>
              </div>

              {/* Stat card 2 */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4">
                <p className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-sky-400" />
                  Total Engagement Reached
                </p>
                <p className="text-2xl font-bold text-sky-400 mt-1.5">
                  {metrics.totalReach.toLocaleString('en-IN')}
                </p>
              </div>

              {/* Stat card 3 */}
              <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4">
                <p className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-indigo-400" />
                  Cost per Reached Unit
                </p>
                <p className="text-2xl font-bold text-emerald-400 mt-1.5">
                  ₹{metrics.costPerReach.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>

          {/* Legend and Analysis Helper */}
          <div className="space-y-5 border-t border-slate-800 pt-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                Activities Legend
              </p>
              <div className="flex flex-col gap-2.5">
                {Object.entries(ACTIVITY_CATEGORIES).map(([key, value]) => {
                  const count = filteredCampaigns.filter((c) => c.category === key).length;
                  return (
                    <div key={key} className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-3.5 h-3.5 rounded-full inline-block"
                          style={{
                            backgroundColor: value.hex,
                            boxShadow: `0 0 8px ${value.hex}66`,
                          }}
                        />
                        <span className="text-slate-300 font-medium text-xs">{key}</span>
                      </div>
                      <span className="text-xs text-slate-500 font-semibold">{count} active</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Scatter plot Guide */}
            <div className="bg-slate-950/40 border border-slate-900 rounded-xl p-3.5 text-xs text-slate-400 space-y-1.5">
              <div className="flex items-center gap-1.5 text-slate-300 font-medium">
                <BarChart3 className="w-3.5 h-3.5 text-indigo-400" />
                <span>Marketing Efficiency</span>
              </div>
              <p className="leading-relaxed">
                Points in the <strong className="text-slate-200">top-left</strong> represent high student/engagement reach at a lower cost (high efficiency). Points in the <strong className="text-slate-200">bottom-right</strong> represent higher cost visits with lower relative reach.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
