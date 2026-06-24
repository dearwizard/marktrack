"use client";

import { Timestamp } from "firebase/firestore";
import type { ActivityReport } from "@/lib/reports";

interface ReportDetailsProps {
  report: ActivityReport;
  onClose: () => void;
  marketerName?: string;
}

function formatReportDate(value: unknown) {
  if (value instanceof Timestamp) {
    return value.toDate().toLocaleDateString();
  }
  if (typeof value === "string" || value instanceof Date) {
    return new Date(value).toLocaleDateString();
  }
  return "Unknown";
}

function DetailRow({ label, value }: { label: string; value: string | React.ReactNode }) {
  return (
    <div className="grid grid-cols-[180px_1fr] gap-x-4 gap-y-3 border-b border-zinc-200 py-3 text-sm">
      <span className="font-medium text-zinc-700">{label}</span>
      <span className="text-zinc-600">{value}</span>
    </div>
  );
}

function formatFieldLabel(key: string): string {
  const labelMap: Record<string, string> = {
    studentsAttended: "Number of students attended",
    studentsRegistered: "Number of students registered",
    listOfStudents: "List of students captured",
    conferenceName: "Conference name",
    targetProfessionals: "Target professionals",
    participantsCount: "No. of participants",
    footFalls: "Foot falls",
    registrations: "No. of registrations",
    feedbackFromClient: "Feedback from Client",
    modeOfMeeting: "Mode of meeting",
    headOfHospital: "Head of Hospital",
    beds: "Number of beds",
    employees: "Number of employees",
    headOfHR: "Head of HR",
    hrContact: "HR Contact",
    contactEmail: "Email of contact",
  };
  return labelMap[key] || key.replace(/([A-Z])/g, " $1").trim();
}

export default function ReportDetails({ report, onClose, marketerName }: ReportDetailsProps) {
  return (
    <section className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-zinc-950">Complete report details</h2>
          <p className="mt-2 text-sm text-zinc-600">
            Review the submitted activity report, including the full observations and contact information.
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-2xl border border-zinc-200 bg-zinc-50 px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-100"
        >
          Close
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {marketerName ? <DetailRow label="Marketer" value={marketerName} /> : null}
        {report.activity_type ? <DetailRow label="Activity" value={report.activity_type} /> : null}
        {report.institution ? <DetailRow label="Institution" value={report.institution} /> : null}
        {report.location ? <DetailRow label="Location" value={report.location} /> : null}
        {report.activity_date ? (
          <DetailRow label="Activity date" value={formatReportDate(report.activity_date)} />
        ) : null}
        {report.submitted_at ? (
          <DetailRow label="Submitted at" value={formatReportDate(report.submitted_at)} />
        ) : null}
        {report.number_of_final_year_students ? (
          <DetailRow label="Final year students" value={report.number_of_final_year_students} />
        ) : null}
        {report.head_of_institute ? (
          <DetailRow label="Head of institute" value={report.head_of_institute} />
        ) : null}
        {report.head_contact ? <DetailRow label="Head contact" value={report.head_contact} /> : null}
        {report.spoc_from_institute ? <DetailRow label="SPOC from institute" value={report.spoc_from_institute} /> : null}
        {report.spoc_contact ? <DetailRow label="SPOC contact" value={report.spoc_contact} /> : null}
        {report.spoc_email ? <DetailRow label="SPOC email" value={report.spoc_email} /> : null}
        {report.cost_of_visit ? <DetailRow label="Cost of visit" value={report.cost_of_visit} /> : null}

        {report.marketing_observation ? (
          <div className="lg:col-span-2 rounded-3xl border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-700">
            <h3 className="mb-2 font-medium text-zinc-900">Marketing observation</h3>
            <p className="whitespace-pre-wrap text-zinc-600">{report.marketing_observation}</p>
          </div>
        ) : null}

        {report.extra_fields && Object.keys(report.extra_fields).length > 0 ? (
          <div className="lg:col-span-2 rounded-3xl border border-zinc-200 bg-zinc-50 p-4 text-sm text-zinc-700">
            <h3 className="mb-3 font-medium text-zinc-900">Additional Details</h3>
            <div className="grid gap-2 lg:grid-cols-2">
              {Object.entries(report.extra_fields).map(([k, v]) =>
                v ? (
                  <div key={k} className="grid grid-cols-[180px_1fr] gap-x-4 gap-y-2">
                    <span className="font-medium text-zinc-700">{formatFieldLabel(k)}</span>
                    <span className="whitespace-pre-wrap text-zinc-600">{v}</span>
                  </div>
                ) : null
              )}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
