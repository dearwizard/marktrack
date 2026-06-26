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
import { Filter, Calendar, BarChart3, TrendingUp, AlertCircle, Coins, Users, CheckCircle, X, Download } from 'lucide-react';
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
  userId: string;
  marketerName: string;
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
            <span className="text-slate-400">Marketer:</span>
            <span className="font-semibold text-white">{data.marketerName}</span>
          </div>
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
  allUsers?: any[];
}

export default function BudgetPerformanceChart({ reports = [], allUsers = [] }: BudgetPerformanceChartProps) {
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [marketerFilter, setMarketerFilter] = useState<string>('all');
  const [hoveredPoint, setHoveredPoint] = useState<ActivityCampaign | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 10;
  const [selectedReport, setSelectedReport] = useState<ActivityReport | null>(null);

  React.useEffect(() => {
    setIsMounted(true);
  }, []);

  // Reset to page 1 when any filters change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [startDate, endDate, categoryFilter, marketerFilter]);

  // Dynamic campaign data mapping from real marketer report submissions
  const campaigns = useMemo<ActivityCampaign[]>(() => {
    if (!reports || reports.length === 0) {
      return [];
    }

    const marketerNames = allUsers.reduce((acc, cur) => {
      acc[cur.uid] = cur.full_name || cur.email;
      return acc;
    }, {} as Record<string, string>);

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
          reachCount = parseFloat(extra.registrations || extra.participants || '0') || 0;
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

        const userId = report.user_id || '';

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
          userId,
          marketerName: marketerNames[userId] || `User (${userId.slice(0, 6)})`,
        };
      });
  }, [reports, allUsers]);

  // List of active marketers who have reports
  const activeMarketersList = useMemo(() => {
    const uids = Array.from(new Set(reports.map((r) => r.user_id).filter(Boolean)));
    return uids
      .map((uid) => {
        const userObj = allUsers.find((u) => u.uid === uid);
        return {
          uid,
          name: userObj ? (userObj.full_name || userObj.email) : `User (${uid.slice(0, 6)})`,
        };
      })
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [reports, allUsers]);

  // Filtered dataset
  const filteredCampaigns = useMemo(() => {
    return campaigns.filter((camp) => {
      const matchesCategory = categoryFilter === 'all' || camp.category === categoryFilter;
      const matchesMarketer = marketerFilter === 'all' || camp.userId === marketerFilter;
      
      let matchesDate = true;
      if (startDate) {
        matchesDate = matchesDate && camp.date >= startDate;
      }
      if (endDate) {
        matchesDate = matchesDate && camp.date <= endDate;
      }
      
      return matchesCategory && matchesMarketer && matchesDate;
    });
  }, [campaigns, startDate, endDate, categoryFilter, marketerFilter]);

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

  // Pagination calculation
  const totalPages = Math.ceil(filteredCampaigns.length / itemsPerPage) || 1;
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentTableItems = useMemo(() => {
    return filteredCampaigns.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredCampaigns, startIndex]);

  const downloadBudgetExcel = () => {
    if (filteredCampaigns.length === 0) return;

    // Pre-process all reports to build a lookup mapping of institution name -> contact/location details
    const institutionDetails: Record<string, {
      location?: string;
      headOfInstitute?: string;
      headContact?: string;
      spocFromInstitute?: string;
      spocContact?: string;
      spocEmail?: string;
    }> = {};

    reports.forEach((r) => {
      if (!r.institution) return;
      const key = r.institution.toLowerCase().trim();
      
      const loc = r.location;
      const head = r.head_of_institute || r.extra_fields?.headOfHospital || r.extra_fields?.headOfInstitute;
      const contact = r.head_contact || r.extra_fields?.contact || r.extra_fields?.headContact;
      const spoc = r.spoc_from_institute || r.extra_fields?.spocFromInstitute || r.extra_fields?.headOfHR;
      const spocCont = r.spoc_contact || r.extra_fields?.spocContact || r.extra_fields?.hrContact;
      const email = r.spoc_email || r.extra_fields?.spocEmail || r.extra_fields?.emailOfContact;

      if (!institutionDetails[key]) {
        institutionDetails[key] = {};
      }

      if (loc && loc !== 'N/A' && loc.trim() !== '') institutionDetails[key].location = loc;
      if (head && head !== 'N/A' && head.trim() !== '') institutionDetails[key].headOfInstitute = head;
      if (contact && contact !== 'N/A' && contact.trim() !== '') institutionDetails[key].headContact = contact;
      if (spoc && spoc !== 'N/A' && spoc.trim() !== '') institutionDetails[key].spocFromInstitute = spoc;
      if (spocCont && spocCont !== 'N/A' && spocCont.trim() !== '') institutionDetails[key].spocContact = spocCont;
      if (email && email !== 'N/A' && email.trim() !== '') institutionDetails[key].spocEmail = email;
    });

    // Header row
    const headers = [
      'Date of Visit',
      'Marketer Name',
      'Institution',
      'Activity Type',
      'Location',
      'Cost of Visit (INR)',
      'Engagement Reach',
      'Reach Unit Label',
      'Cost per Reach Unit (INR)',
      'Head of Institute',
      'Head Contact',
      'SPOC from Institute',
      'SPOC Contact',
      'SPOC Email',
      'Marketing Observation',
      'Additional Details'
    ];

    const getVal = (val: string | undefined, fallback: string | undefined) => {
      if (!val || val === 'N/A' || val.trim() === '') return fallback || 'N/A';
      return val;
    };

    const rows = filteredCampaigns.map((camp) => {
      // Find the corresponding original report for more details
      const originalReport = reports.find((r) => r.id === camp.id);

      const cost = camp.costOfVisit;
      const reach = camp.reachCount;
      const costPerReach = reach > 0 ? (cost / reach).toFixed(2) : 'N/A';

      const instKey = camp.institution.toLowerCase().trim();
      const cached = institutionDetails[instKey] || {};

      const headOfInstitute = getVal(originalReport?.head_of_institute || originalReport?.extra_fields?.headOfHospital || originalReport?.extra_fields?.headOfInstitute, cached.headOfInstitute);
      const headContact = getVal(originalReport?.head_contact || originalReport?.extra_fields?.contact || originalReport?.extra_fields?.headContact, cached.headContact);
      const spocFromInstitute = getVal(originalReport?.spoc_from_institute || originalReport?.extra_fields?.spocFromInstitute || originalReport?.extra_fields?.headOfHR, cached.spocFromInstitute);
      const spocContact = getVal(originalReport?.spoc_contact || originalReport?.extra_fields?.spocContact || originalReport?.extra_fields?.hrContact, cached.spocContact);
      const spocEmail = getVal(originalReport?.spoc_email || originalReport?.extra_fields?.spocEmail || originalReport?.extra_fields?.emailOfContact, cached.spocEmail);
      const marketingObservation = getVal(originalReport?.marketing_observation || originalReport?.extra_fields?.marketingObservation || originalReport?.extra_fields?.feedbackFromClient, 'N/A');

      // Collect any other dynamic extra fields that aren't mapped directly to standard columns
      const extraList: string[] = [];
      if (originalReport?.extra_fields) {
        const excludedKeys = [
          'headOfHospital', 'headOfInstitute', 'contact', 'headContact', 
          'spocFromInstitute', 'headOfHR', 'spocContact', 'hrContact', 
          'spocEmail', 'emailOfContact', 'marketingObservation', 'feedbackFromClient',
          'institution', 'hospitalName', 'conferenceName', 'location', 
          'finalYearStudents', 'numberOfFinalYearStudents', 'costOfVisit', 'date'
        ];
        Object.entries(originalReport.extra_fields).forEach(([key, val]) => {
          if (val && !excludedKeys.includes(key)) {
            const readableKey = key
              .replace(/([A-Z])/g, ' $1')
              .replace(/^./, str => str.toUpperCase())
              .trim();
            extraList.push(`${readableKey}: ${val}`);
          }
        });
      }
      const additionalDetails = extraList.join('; ') || 'N/A';

      return [
        camp.date,
        camp.marketerName,
        camp.institution,
        camp.activityType,
        getVal(camp.location, cached.location),
        cost,
        reach,
        camp.reachLabel,
        costPerReach,
        headOfInstitute,
        headContact,
        spocFromInstitute,
        spocContact,
        spocEmail,
        marketingObservation,
        additionalDetails
      ];
    });

    // Convert to CSV string
    const csvContent = [
      headers.map(h => `"${String(h).replace(/"/g, '""')}"`).join(','),
      ...rows.map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    ].join('\n');

    // Create Blob with UTF-8 BOM and trigger download
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `budget_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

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
              className="bg-transparent text-sm text-slate-200 outline-none cursor-pointer font-medium p-0 focus:ring-0 [color-scheme:dark] border-none"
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
              className="bg-transparent text-sm text-slate-200 outline-none cursor-pointer font-medium p-0 focus:ring-0 [color-scheme:dark] border-none"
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
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-2xl px-3.5 py-1.5">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-transparent text-sm text-slate-200 outline-none cursor-pointer pr-8 font-medium border-none focus:ring-0 focus:outline-none"
            >
              <option value="all" className="bg-slate-900 text-slate-100">All Activities</option>
              {Object.keys(ACTIVITY_CATEGORIES).map((cat) => (
                <option key={cat} value={cat} className="bg-slate-900 text-slate-100">
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {/* Marketer Filter */}
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-2xl px-3.5 py-1.5">
            <Users className="w-4 h-4 text-slate-400" />
            <select
              value={marketerFilter}
              onChange={(e) => setMarketerFilter(e.target.value)}
              className="bg-transparent text-sm text-slate-200 outline-none cursor-pointer pr-8 font-medium border-none focus:ring-0 focus:outline-none"
            >
              <option value="all" className="bg-slate-900 text-slate-100">All Marketers</option>
              {activeMarketersList.map((m) => (
                <option key={m.uid} value={m.uid} className="bg-slate-900 text-slate-100">
                  {m.name}
                </option>
              ))}
            </select>
          </div>

          {/* Download Excel Button */}
          <button
            onClick={downloadBudgetExcel}
            disabled={filteredCampaigns.length === 0}
            className="flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 disabled:bg-slate-900 disabled:text-slate-500 disabled:border-slate-800 disabled:cursor-not-allowed border border-sky-600 text-white rounded-2xl text-sm font-semibold transition-all duration-200 shadow-sm cursor-pointer"
            title="Download budget data as Excel/CSV"
          >
            <Download className="w-4 h-4" />
            <span>Download Excel</span>
          </button>
        </div>
      </div>

      {/* Grid containing Chart & Info Panel */}
      <div className="grid gap-8 lg:grid-cols-[1fr_300px]">
        {/* Left Column: Table & Chart */}
        <div className="space-y-6 min-w-0">
          {/* Excel Export Brief Table */}
          <div className="rounded-[24px] border border-slate-900 bg-slate-950/40 p-5 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-semibold uppercase tracking-[0.15em] text-slate-300">
                  Export Data Preview
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Brief preview of the {filteredCampaigns.length} record{filteredCampaigns.length === 1 ? '' : 's'} matching current filters.
                </p>
              </div>
            </div>
            
            <div className="overflow-x-auto rounded-xl border border-slate-900 bg-slate-950/60 max-h-[520px]">
              <table className="min-w-full text-left text-sm text-slate-300 border-collapse">
                <thead className="bg-slate-900/80 sticky top-0 z-10 border-b border-slate-850">
                  <tr className="text-slate-400 font-semibold text-[11px] uppercase tracking-wider bg-slate-900">
                    <th className="px-4 py-3.5">Date</th>
                    <th className="px-4 py-3.5">Marketer</th>
                    <th className="px-4 py-3.5">Institution</th>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5 text-right">Cost (₹)</th>
                    <th className="px-4 py-3.5 text-right">Reach</th>
                  </tr>
                </thead>
                <tbody>
                  {currentTableItems.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-slate-500">
                        No matching records.
                      </td>
                    </tr>
                  ) : (
                    currentTableItems.map((camp) => {
                      const colors = ACTIVITY_CATEGORIES[camp.category] || {
                        hex: '#cbd5e1',
                        bg: 'bg-slate-500/10',
                        border: 'border-slate-500/30',
                        text: 'text-slate-400',
                      };
                      const isHovered = hoveredPoint?.id === camp.id;
                      return (
                        <tr
                          key={camp.id}
                          className={`border-b border-slate-900/60 transition-colors duration-150 cursor-pointer ${
                            isHovered ? 'bg-slate-900/50 text-white' : 'hover:bg-slate-900/20'
                          }`}
                          onMouseEnter={() => setHoveredPoint(camp)}
                          onMouseLeave={() => setHoveredPoint(null)}
                          onClick={() => {
                            const original = reports.find(r => r.id === camp.id);
                            if (original) setSelectedReport(original || null);
                          }}
                        >
                          <td className="px-4 py-4 whitespace-nowrap text-slate-400">
                            {new Date(camp.date).toLocaleDateString(undefined, {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap font-medium">
                            {camp.marketerName}
                          </td>
                          <td className="px-4 py-4 font-medium max-w-[160px] truncate" title={camp.institution}>
                            {camp.institution}
                          </td>
                          <td className="px-4 py-4 whitespace-nowrap">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${colors.bg} ${colors.border} ${colors.text}`}
                            >
                              {camp.category}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-right font-semibold text-emerald-400 whitespace-nowrap">
                            ₹{camp.costOfVisit.toLocaleString('en-IN')}
                          </td>
                          <td className="px-4 py-4 text-right whitespace-nowrap">
                            <span className="font-semibold text-sky-400 text-sm">{camp.reachCount.toLocaleString()}</span>
                            <span className="text-[10px] text-slate-500 block mt-0.5">{camp.reachLabel}</span>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {filteredCampaigns.length > itemsPerPage && (
              <div className="flex items-center justify-between mt-3 px-1">
                <span className="text-[11px] text-slate-500">
                  Showing {startIndex + 1} to {Math.min(startIndex + itemsPerPage, filteredCampaigns.length)} of {filteredCampaigns.length}
                </span>
                <div className="flex gap-2">
                  <button
                    onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                    disabled={currentPage === 1}
                    className="px-2.5 py-1 text-[11px] font-semibold bg-slate-900 border border-slate-800 text-slate-300 rounded-lg hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Prev
                  </button>
                  <button
                    onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                    disabled={currentPage === totalPages}
                    className="px-2.5 py-1 text-[11px] font-semibold bg-slate-900 border border-slate-800 text-slate-300 rounded-lg hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>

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
                <ScatterChart margin={{ top: 20, right: 20, bottom: 30, left: 20 }}>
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
                           onClick={() => {
                             const original = reports.find(r => r.id === entry.id);
                             if (original) setSelectedReport(original || null);
                           }}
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

      {/* Report Details Modal */}
      {selectedReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
          <div className="w-full max-w-3xl rounded-[32px] border border-slate-800 bg-slate-950 p-8 shadow-2xl overflow-y-auto max-h-[90vh]">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-900 pb-5 mb-6">
              <div>
                <span className="text-xs uppercase tracking-[0.24em] text-slate-500 font-semibold">Report Submission Details</span>
                <h3 className="text-2xl font-bold text-white mt-1">
                  {selectedReport.institution || 'Activity Report'}
                </h3>
              </div>
              <button
                onClick={() => setSelectedReport(null)}
                className="flex items-center justify-center p-2 rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white hover:border-slate-700 transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="space-y-6">
              {/* Primary Stats Grid */}
              <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
                <div className="rounded-2xl border border-slate-950 bg-slate-900/40 p-4">
                  <span className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold">Marketer</span>
                  <p className="mt-1 text-sm font-semibold text-slate-200">
                    {(() => {
                      const userObj = allUsers.find(u => u.uid === selectedReport.user_id);
                      return userObj ? (userObj.full_name || userObj.email) : `User (${selectedReport.user_id.slice(0, 6)})`;
                    })()}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-950 bg-slate-900/40 p-4">
                  <span className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold">Activity Type</span>
                  <p className="mt-1 text-sm font-semibold text-sky-400">{selectedReport.activity_type}</p>
                </div>
                <div className="rounded-2xl border border-slate-950 bg-slate-900/40 p-4">
                  <span className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold">Location</span>
                  <p className="mt-1 text-sm font-semibold text-slate-200">{selectedReport.location}</p>
                </div>
                <div className="rounded-2xl border border-slate-950 bg-slate-900/40 p-4">
                  <span className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold">Date of Visit</span>
                  <p className="mt-1 text-sm font-semibold text-slate-200">
                    {(() => {
                      try {
                        const d = typeof selectedReport.activity_date?.toDate === 'function'
                          ? selectedReport.activity_date.toDate()
                          : new Date(selectedReport.activity_date as any);
                        return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
                      } catch (e) {
                        return 'N/A';
                      }
                    })()}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-950 bg-slate-900/40 p-4">
                  <span className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold">Cost of Visit</span>
                  <p className="mt-1 text-sm font-bold text-emerald-400">
                    ₹{parseFloat((selectedReport.cost_of_visit || '').replace(/[^0-9.]/g, '') || '0').toLocaleString('en-IN')}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-950 bg-slate-900/40 p-4">
                  <span className="block text-[10px] uppercase tracking-wider text-slate-500 font-bold">Metric Value</span>
                  <p className="mt-1 text-sm font-bold text-indigo-400">
                    {(() => {
                      const cost = parseFloat((selectedReport.cost_of_visit || '').replace(/[^0-9.]/g, '') || '0');
                      let reach = 0;
                      let label = 'Reach';

                      const type = selectedReport.activity_type || '';
                      if (type === 'Meetings with Institutes') {
                        reach = parseFloat(selectedReport.number_of_final_year_students) || 0;
                        label = 'Final Year Students';
                      } else if (type === 'Campaigns Conducted') {
                        const extra = selectedReport.extra_fields || {};
                        reach = parseFloat(extra.studentsRegistered || extra.studentsAttended || '0') || 0;
                        label = 'Students Registered';
                      } else if (type === 'Participation in Conferences') {
                        const extra = selectedReport.extra_fields || {};
                        reach = parseFloat(extra.registrations || extra.participants || '0') || 0;
                        label = 'Registrations';
                      } else if (type === 'Meetings with Hospitals') {
                        const extra = selectedReport.extra_fields || {};
                        reach = parseFloat(extra.beds || extra.employees || '0') || 0;
                        label = 'Beds';
                      } else {
                        reach = parseFloat(selectedReport.number_of_final_year_students) || 0;
                        label = 'Students';
                      }

                      return `${reach.toLocaleString()} (${label})`;
                    })()}
                  </p>
                </div>
              </div>

              {/* Secondary Details Grid */}
              <div className="grid gap-6 md:grid-cols-2">
                {/* Contact / SPOC details */}
                {(selectedReport.head_of_institute || selectedReport.head_contact || selectedReport.spoc_from_institute) && (
                  <div className="rounded-[24px] border border-slate-900 bg-slate-900/20 p-5 space-y-4">
                    <h4 className="text-xs uppercase tracking-wider text-slate-400 font-bold border-b border-slate-900 pb-2">
                      Key Contacts
                    </h4>
                    <div className="space-y-3 text-xs text-slate-300">
                      {selectedReport.head_of_institute && (
                        <div className="flex justify-between">
                          <span className="text-slate-500">Head of Institute/Hospital:</span>
                          <span className="font-semibold text-slate-200">{selectedReport.head_of_institute}</span>
                        </div>
                      )}
                      {selectedReport.head_contact && (
                        <div className="flex justify-between">
                          <span className="text-slate-500">Head Contact:</span>
                          <span className="font-semibold text-slate-200">{selectedReport.head_contact}</span>
                        </div>
                      )}
                      {selectedReport.spoc_from_institute && (
                        <div className="flex justify-between border-t border-slate-900/60 pt-2 mt-2">
                          <span className="text-slate-500">SPOC Name:</span>
                          <span className="font-semibold text-slate-200">{selectedReport.spoc_from_institute}</span>
                        </div>
                      )}
                      {selectedReport.spoc_contact && (
                        <div className="flex justify-between">
                          <span className="text-slate-500">SPOC Contact:</span>
                          <span className="font-semibold text-slate-200">{selectedReport.spoc_contact}</span>
                        </div>
                      )}
                      {selectedReport.spoc_email && (
                        <div className="flex justify-between">
                          <span className="text-slate-500">SPOC Email:</span>
                          <span className="font-semibold text-slate-200">{selectedReport.spoc_email}</span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Extra fields details */}
                {selectedReport.extra_fields && Object.keys(selectedReport.extra_fields).length > 0 && (
                  <div className="rounded-[24px] border border-slate-900 bg-slate-900/20 p-5 space-y-4">
                    <h4 className="text-xs uppercase tracking-wider text-slate-400 font-bold border-b border-slate-900 pb-2">
                      Extra Information
                    </h4>
                    <div className="space-y-3 text-xs text-slate-300">
                      {Object.entries(selectedReport.extra_fields).map(([key, val]) => {
                        if (!val) return null;
                        // Format CamelCase or snake_case key to human readable
                        const readableKey = key
                          .replace(/([A-Z])/g, ' $1')
                          .replace(/^./, str => str.toUpperCase())
                          .trim();
                        return (
                          <div key={key} className="flex justify-between">
                            <span className="text-slate-500">{readableKey}:</span>
                            <span className="font-semibold text-slate-200">{val}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Marketing Observation */}
              {selectedReport.marketing_observation && (
                <div className="rounded-[24px] border border-slate-900 bg-slate-900/20 p-5">
                  <h4 className="text-xs uppercase tracking-wider text-slate-400 font-bold border-b border-slate-900 pb-2 mb-3">
                    Marketing Observations
                  </h4>
                  <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {selectedReport.marketing_observation}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
