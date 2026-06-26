'use client';

import { useEffect, useState, useMemo } from 'react';
import { Timestamp } from 'firebase/firestore';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { createReport, fetchReportsForUser, type ActivityReport } from '@/lib/reports';

interface ActivityField {
  name: string;
  label: string;
  type: 'text' | 'number' | 'date' | 'textarea';
  required: boolean;
}

interface Activity {
  id: string;
  name: string;
  kpi: string;
  fields: ActivityField[];
}

const ACTIVITIES: Activity[] = [
  {
    id: 'meetings-institutes',
    name: 'Meetings with Institutes',
    kpi: 'No. of Meetings coordinated',
    fields: [
      { name: 'institution', label: 'Institution', type: 'text', required: true },
      { name: 'location', label: 'Location', type: 'text', required: true },
      { name: 'finalYearStudents', label: 'Number of Final year students', type: 'number', required: true },
      { name: 'headOfInstitute', label: 'Head of Institute', type: 'text', required: true },
      { name: 'headContact', label: 'Head Contact', type: 'text', required: true },
      { name: 'spocFromInstitute', label: 'SPOC from Institute', type: 'text', required: false },
      { name: 'spocContact', label: 'SPOC Contact', type: 'text', required: false },
      { name: 'spocEmail', label: 'SPOC email', type: 'text', required: false },
      { name: 'costOfVisit', label: 'Cost of Visit', type: 'number', required: false },
      { name: 'marketingObservation', label: 'Marketing Observation', type: 'textarea', required: false },
    ],
  },
  {
    id: 'followup-institutes',
    name: 'Follow up with Institutes',
    kpi: 'No. of Follow-Ups',
    fields: [
      { name: 'institution', label: 'Institution', type: 'text', required: true },
      { name: 'location', label: 'Location', type: 'text', required: true },
      { name: 'date', label: 'Date', type: 'date', required: true },
      { name: 'feedbackFromClient', label: 'Feedback from Client', type: 'textarea', required: true },
      { name: 'modeOfMeeting', label: 'Mode of meeting', type: 'text', required: false },
      { name: 'costOfVisit', label: 'Cost of Visit', type: 'number', required: false },
      { name: 'marketingObservation', label: 'Marketing Observation', type: 'textarea', required: false },
    ],
  },
  {
    id: 'campaigns-conducted',
    name: 'Campaigns Conducted',
    kpi: 'No. of Campaigns performed',
    fields: [
      { name: 'institution', label: 'Institution', type: 'text', required: true },
      { name: 'location', label: 'Location', type: 'text', required: true },
      { name: 'studentsAttended', label: 'No. of Students attended', type: 'number', required: true },
      { name: 'studentsRegistered', label: 'No. of Students Registered', type: 'number', required: true },
      { name: 'listOfStudents', label: 'List of students captured', type: 'textarea', required: false },
      { name: 'costOfVisit', label: 'Cost of Visit', type: 'number', required: false },
      { name: 'marketingObservation', label: 'Marketing Observation', type: 'textarea', required: false },
    ],
  },
  {
    id: 'participation-conferences',
    name: 'Participation in Conferences',
    kpi: 'No. of Conferences attended',
    fields: [
      { name: 'conferenceName', label: 'Conference Name', type: 'text', required: true },
      { name: 'location', label: 'Location', type: 'text', required: true },
      { name: 'targetProfessionals', label: 'Target professionals', type: 'text', required: true },
      { name: 'participants', label: 'No. Participants of Conf.', type: 'number', required: true },
      { name: 'footFalls', label: 'foot falls of participants', type: 'number', required: false },
      { name: 'registrations', label: 'No. of registrations', type: 'number', required: false },
      { name: 'costOfVisit', label: 'Cost of Visit', type: 'number', required: false },
      { name: 'marketingObservation', label: 'Marketing Observation', type: 'textarea', required: false },
    ],
  },
  {
    id: 'meetings-hospitals',
    name: 'Meetings with Hospitals',
    kpi: 'No. of Meetings coordinated',
    fields: [
      { name: 'hospitalName', label: 'Hospital Name', type: 'text', required: true },
      { name: 'location', label: 'Location', type: 'text', required: true },
      { name: 'beds', label: 'No. of Beds', type: 'number', required: true },
      { name: 'employees', label: 'No. of Employees', type: 'number', required: true },
      { name: 'headOfHospital', label: 'Head of Hospital', type: 'text', required: true },
      { name: 'contact', label: 'Contact', type: 'text', required: true },
      { name: 'headOfHR', label: 'Head of HR', type: 'text', required: false },
      { name: 'hrContact', label: 'HR Contact', type: 'text', required: false },
      { name: 'emailOfContact', label: 'email of contact', type: 'text', required: false },
      { name: 'costOfVisit', label: 'Cost of Visit', type: 'number', required: false },
      { name: 'marketingObservation', label: 'Marketing Observation', type: 'textarea', required: false },
    ],
  },
  {
    id: 'followup-hospitals',
    name: 'Follow up with Hospitals',
    kpi: 'No. of Follow-Ups',
    fields: [
      { name: 'institution', label: 'Institution', type: 'text', required: true },
      { name: 'location', label: 'Location', type: 'text', required: true },
      { name: 'date', label: 'Date', type: 'date', required: true },
      { name: 'feedbackFromClient', label: 'Feedback from Client', type: 'textarea', required: true },
      { name: 'modeOfMeeting', label: 'Mode of meeting', type: 'text', required: false },
      { name: 'costOfVisit', label: 'Cost of Visit', type: 'number', required: false },
      { name: 'marketingObservation', label: 'Marketing Observation', type: 'textarea', required: false },
    ],
  },
];

interface Record {
  id: string;
  activityId: string;
  activityName: string;
  data: globalThis.Record<string, any>;
  timestamp: string;
}

export default function ActivityReportForm() {
  const [selectedActivityId, setSelectedActivityId] = useState<string>('');
  const [formData, setFormData] = useState<globalThis.Record<string, any>>({});
  const [records, setRecords] = useState<Record[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<Record | null>(null);
  const [loadingRecords, setLoadingRecords] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const selectedActivity = ACTIVITIES.find((a) => a.id === selectedActivityId);

  const filteredActivityRecords = useMemo(() => {
    if (!selectedActivityId) return [];
    return records.filter((r) => r.activityId === selectedActivityId || r.activityName === selectedActivity?.name);
  }, [records, selectedActivityId, selectedActivity]);

  const leftFields = useMemo(() => {
    if (!selectedActivity) return [];
    const half = Math.ceil(selectedActivity.fields.length / 2);
    return selectedActivity.fields.slice(0, half);
  }, [selectedActivity]);

  const rightFields = useMemo(() => {
    if (!selectedActivity) return [];
    const half = Math.ceil(selectedActivity.fields.length / 2);
    return selectedActivity.fields.slice(half);
  }, [selectedActivity]);

  const handleInputChange = (fieldName: string, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [fieldName]: value,
    }));
  };

  const handleActivityChange = (activityId: string) => {
    setSelectedActivityId(activityId);
    setFormData({});
    setShowForm(true);
  };

  const loadReports = async (userId: string) => {
    try {
      setLoadingRecords(true);
      const fetched = await fetchReportsForUser(userId);
      const normalized = fetched.map((report) => {
        const activity = ACTIVITIES.find((activity) => activity.name === report.activity_type);
        const fieldMap: globalThis.Record<string, string> = {
          institution: 'institution',
          location: 'location',
          number_of_final_year_students: 'finalYearStudents',
          head_of_institute: 'headOfInstitute',
          head_contact: 'headContact',
          spoc_from_institute: 'spocFromInstitute',
          spoc_contact: 'spocContact',
          spoc_email: 'spocEmail',
          cost_of_visit: 'costOfVisit',
          marketing_observation: 'marketingObservation',
          activity_date: 'date',
        };

        const baseData: globalThis.Record<string, any> = Object.entries({
          institution: report.institution,
          location: report.location,
          number_of_final_year_students: report.number_of_final_year_students,
          head_of_institute: report.head_of_institute,
          head_contact: report.head_contact,
          spoc_from_institute: report.spoc_from_institute,
          spoc_contact: report.spoc_contact,
          spoc_email: report.spoc_email,
          cost_of_visit: report.cost_of_visit,
          marketing_observation: report.marketing_observation,
          activity_date: report.activity_date,
        }).reduce((acc, [key, value]) => {
          const mappedKey = fieldMap[key] ?? key;
          acc[mappedKey] = key === 'activity_date'
            ? value instanceof Timestamp
              ? value.toDate().toISOString().slice(0, 10)
              : String(value)
            : value;
          return acc;
        }, {} as globalThis.Record<string, any>);

        return {
          id: report.id,
          activityId: activity?.id || report.activity_type,
          activityName: report.activity_type,
          timestamp:
            report.submitted_at instanceof Timestamp
              ? report.submitted_at.toDate().toLocaleString()
              : String(report.submitted_at),
          data: {
            ...baseData,
            ...report.extra_fields,
          },
        };
      });

      setRecords(normalized);
    } catch (error) {
      console.error(error);
      setErrorMessage('Failed to load saved reports.');
    } finally {
      setLoadingRecords(false);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (user?.uid) {
        loadReports(user.uid);
      } else {
        setRecords([]);
        setLoadingRecords(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedActivity) return;

    // Validate required fields
    const missingFields = selectedActivity.fields
      .filter((f) => f.required && !formData[f.name])
      .map((f) => f.label);

    if (missingFields.length > 0) {
      alert(`Please fill in required fields: ${missingFields.join(', ')}`);
      return;
    }

    const currentUser = auth.currentUser;
    if (!currentUser) {
      setErrorMessage('Please sign in before submitting a report.');
      return;
    }

    const normalizeValue = (value: unknown) => String(value ?? '').trim();
    const extraFields = { ...formData } as globalThis.Record<string, string>;

    const institution = normalizeValue(
      formData.institution ?? formData.hospitalName ?? formData.conferenceName
    );
    const location = normalizeValue(formData.location);
    const numberOfFinalYearStudents = normalizeValue(
      formData.finalYearStudents ?? formData.numberOfFinalYearStudents
    );
    const headOfInstitute = normalizeValue(formData.headOfInstitute);
    const headContact = normalizeValue(formData.headContact);
    const spocFromInstitute = normalizeValue(formData.spocFromInstitute);
    const spocContact = normalizeValue(formData.spocContact);
    const spocEmail = normalizeValue(formData.spocEmail);
    const costOfVisit = normalizeValue(formData.costOfVisit);
    const marketingObservation = normalizeValue(formData.marketingObservation);
    const activityDate = formData.date ? new Date(formData.date) : new Date();

    [
      'institution',
      'hospitalName',
      'conferenceName',
      'location',
      'finalYearStudents',
      'numberOfFinalYearStudents',
      'headOfInstitute',
      'headContact',
      'spocFromInstitute',
      'spocContact',
      'spocEmail',
      'costOfVisit',
      'marketingObservation',
      'date',
    ].forEach((key) => delete extraFields[key]);

    try {
      await createReport(
        currentUser.uid,
        selectedActivity.name,
        institution,
        location,
        numberOfFinalYearStudents,
        headOfInstitute,
        headContact,
        spocFromInstitute,
        spocContact,
        spocEmail,
        costOfVisit,
        marketingObservation,
        activityDate,
        extraFields
      );

      await loadReports(currentUser.uid);
      setFormData({});
      setShowForm(false);
      setSelectedActivityId('');
      setErrorMessage(null);
    } catch (error) {
      console.error(error);
      setErrorMessage('Failed to save report. Please try again.');
    }
  };

  const handleDeleteRecord = (recordId: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== recordId));
  };

  return (
    <div className="min-h-screen bg-[#090b16] text-slate-100">
      <div className="mx-auto max-w-[1280px] px-6 py-8 md:px-10">
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-4xl font-semibold text-white">Activity Report Form</h1>
            <p className="mt-2 text-slate-400">Select an activity and fill in the required details</p>
          </div>
          <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-2xl px-5 py-3 min-w-[320px]">
            <select
              value={selectedActivityId}
              onChange={(event) => handleActivityChange(event.target.value)}
              className="w-full bg-transparent text-base text-slate-200 outline-none cursor-pointer pr-10 font-semibold border-none focus:ring-0 focus:outline-none [color-scheme:dark]"
            >
              <option value="" className="bg-slate-900 text-slate-100">Select an activity</option>
              {ACTIVITIES.map((activity) => (
                <option key={activity.id} value={activity.id} className="bg-slate-900 text-slate-100">
                  {activity.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {errorMessage && (
          <div className="mb-8 rounded-2xl border border-red-500/40 bg-red-500/10 p-4 text-sm text-red-200">
            {errorMessage}
          </div>
        )}

        {showForm && selectedActivity ? (
          <form onSubmit={handleSubmit} className="h-full">
            <div className="grid gap-6 lg:grid-cols-2 items-stretch">
              {/* Basic Fields (Left Column) */}
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-6 shadow-lg h-full flex flex-col justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-white mb-4">Basic Information</h2>
                  
                  {leftFields.length > 0 && (
                    <div className="space-y-4">
                      {leftFields.map((field) => (
                        <div key={field.name}>
                          <label className="block text-sm font-medium text-slate-300 mb-2">
                            {field.label}
                            {field.required && <span className="text-red-400 ml-1">*</span>}
                          </label>
                          {field.type === 'textarea' ? (
                            <textarea
                              value={formData[field.name] || ''}
                              onChange={(e) => handleInputChange(field.name, e.target.value)}
                              placeholder={`Enter ${field.label.toLowerCase()}`}
                              rows={3}
                              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                            />
                          ) : (
                            <input
                              type={field.type}
                              value={formData[field.name] || ''}
                              onChange={(e) => handleInputChange(field.name, e.target.value)}
                              placeholder={`Enter ${field.label.toLowerCase()}`}
                              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                            />
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Additional Fields & Action Buttons (Right Column) */}
              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-6 shadow-lg h-full flex flex-col justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-white mb-2">{selectedActivity.name}</h2>
                  <p className="text-sm text-slate-400 mb-4">KPI: {selectedActivity.kpi}</p>

                  <div className="space-y-4">
                    {rightFields.map((field) => (
                      <div key={field.name}>
                        <label className="block text-sm font-medium text-slate-300 mb-2">
                          {field.label}
                          {field.required && <span className="text-red-400 ml-1">*</span>}
                        </label>
                        {field.type === 'textarea' ? (
                          <textarea
                            value={formData[field.name] || ''}
                            onChange={(e) => handleInputChange(field.name, e.target.value)}
                            placeholder={`Enter ${field.label.toLowerCase()}`}
                            rows={3}
                            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                          />
                        ) : (
                          <input
                            type={field.type}
                            value={formData[field.name] || ''}
                            onChange={(e) => handleInputChange(field.name, e.target.value)}
                            placeholder={`Enter ${field.label.toLowerCase()}`}
                            className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-white outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-500/20"
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-6 mt-6 border-t border-slate-800">
                  <button
                    type="submit"
                    className="flex-grow rounded-lg bg-sky-600 px-4 py-2.5 font-medium text-white hover:bg-sky-700 transition"
                  >
                    Save Entry
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowForm(false);
                      setSelectedActivityId('');
                      setFormData({});
                    }}
                    className="flex-grow rounded-lg border border-slate-700 px-4 py-2.5 font-medium text-slate-300 hover:bg-slate-800 transition"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </form>
        ) : (
          <div className="rounded-2xl border border-slate-800 bg-slate-900/20 p-8 flex items-center justify-center text-slate-500 text-sm text-center min-h-[250px] w-full">
            Please select an activity from the dropdown at the top to fill out the report form.
          </div>
        )}

        {selectedRecord && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
            <div className="w-full max-w-3xl rounded-3xl border border-slate-700 bg-slate-950 p-6 shadow-xl">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold text-white">Report details</h2>
                  <p className="text-sm text-slate-400">Review the full submission for this report.</p>
                </div>
                <button
                  onClick={() => setSelectedRecord(null)}
                  className="rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 transition"
                >
                  Close
                </button>
              </div>
              <div className="grid gap-4">
                <div className="rounded-2xl bg-slate-900 p-4 text-sm text-slate-300">
                  <div className="mb-3">
                    <span className="block text-xs uppercase tracking-[0.24em] text-slate-500">Activity</span>
                    <p className="text-lg font-semibold text-white">{selectedRecord.activityName}</p>
                  </div>
                  <div>
                    <span className="block text-xs uppercase tracking-[0.24em] text-slate-500">Submitted</span>
                    <p className="text-sm text-slate-300">{selectedRecord.timestamp}</p>
                  </div>
                </div>
                <div className="grid gap-3 md:grid-cols-2">
                  {Object.entries(selectedRecord.data).map(([key, value]) => {
                    if (!value) return null;
                    const recordActivity = ACTIVITIES.find((activity) => activity.id === selectedRecord.activityId);
                    const field = recordActivity?.fields.find((f) => f.name === key);
                    let label = field?.label || key;
                    if (key === 'institution') {
                      if (selectedRecord.activityId === 'meetings-hospitals') {
                        label = 'Hospital Name';
                      } else if (selectedRecord.activityId === 'participation-conferences') {
                        label = 'Conference Name';
                      } else {
                        label = 'Institution';
                      }
                    }
                    return (
                      <div key={key} className="rounded-2xl bg-slate-900 p-4">
                        <p className="text-xs uppercase tracking-[0.24em] text-slate-500">{label}</p>
                        <p className="mt-2 text-sm text-slate-200 break-words">{String(value)}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Records Log */}
        {records.length > 0 && (
          <div className="mt-8 rounded-2xl border border-slate-800 bg-slate-950/70 p-6 shadow-lg">
            <h2 className="text-xl font-semibold text-white mb-4">Activity Log ({records.length})</h2>
            <div className="space-y-3">
              {records.map((record) => (
                <div key={record.id} className="rounded-lg border border-slate-700 bg-slate-900 p-4 transition hover:border-sky-500 hover:bg-slate-800/90">
                  <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-sky-400">{record.activityName}</h3>
                      <p className="text-xs text-slate-500 mt-1">{record.timestamp}</p>
                      <div className="mt-3 grid gap-2 text-sm">
                        {Object.entries(record.data).slice(0, 3).map(([key, value]) => {
                          if (!value) return null;
                          const recordActivity = ACTIVITIES.find((activity) => activity.id === record.activityId);
                          const field = recordActivity?.fields.find((f) => f.name === key);
                          let label = field?.label || key;
                          if (key === 'institution') {
                            if (record.activityId === 'meetings-hospitals') {
                              label = 'Hospital Name';
                            } else if (record.activityId === 'participation-conferences') {
                              label = 'Conference Name';
                            } else {
                              label = 'Institution';
                            }
                          }
                          return (
                            <div key={key} className="flex gap-2">
                              <span className="text-slate-500 min-w-fit">{label}:</span>
                              <span className="text-slate-300 break-words">
                                {typeof value === 'string' && value.length > 50
                                  ? `${value.substring(0, 50)}...`
                                  : String(value)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <div className="flex flex-col gap-2 md:items-end">
                      <button
                        onClick={() => setSelectedRecord(record)}
                        className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 transition"
                      >
                        View details
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
