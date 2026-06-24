"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Timestamp } from "firebase/firestore";
import { useAuth } from "@/components/AuthProvider";
import ReportDetails from "@/components/ReportDetails";
import { createReport, fetchReportsForUser, type ActivityReport } from "@/lib/reports";
import type { AppUser } from "@/lib/auth";

interface MarketerPortalProps {
  user: AppUser;
}

export default function MarketerPortal({ user }: MarketerPortalProps) {
  const { logout } = useAuth();
  const router = useRouter();
  const [activityType, setActivityType] = useState("");
  const [institution, setInstitution] = useState("");
  const [location, setLocation] = useState("");
  const [numberOfFinalYearStudents, setNumberOfFinalYearStudents] = useState("");
  const [headOfInstitute, setHeadOfInstitute] = useState("");
  const [headContact, setHeadContact] = useState("");
  const [spocFromInstitute, setSpocFromInstitute] = useState("");
  const [spocContact, setSpocContact] = useState("");
  const [spocEmail, setSpocEmail] = useState("");
  const [costOfVisit, setCostOfVisit] = useState("");
  const [marketingObservation, setMarketingObservation] = useState("");
  const [activityDate, setActivityDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [reports, setReports] = useState<ActivityReport[]>([]);
  const [selectedReport, setSelectedReport] = useState<ActivityReport | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [extraFields, setExtraFields] = useState<Record<string, string>>({});

  // Determine which fields should be shown for each activity type (based on image columns).
  const isVisible = (field: string) => {
    const map: Record<string, string[]> = {
      "Meetings with Institutes": [
        "institution",
        "location",
        "numberOfFinalYearStudents",
        "headOfInstitute",
        "headContact",
        "spocFromInstitute",
        "spocContact",
        "spocEmail",
        "costOfVisit",
        "marketingObservation",
      ],
      "Follow up with Institutes": [
        "institution",
        "location",
        "activityDate",
        "feedbackFromClient",
        "modeOfMeeting",
        "costOfVisit",
        "marketingObservation",
      ],
      "Campaigns conducted": [
        "institution",
        "location",
        "studentsAttended",
        "studentsRegistered",
        "listOfStudents",
        "costOfVisit",
        "marketingObservation",
      ],
      "Participation in conferences": [
        "conferenceName",
        "location",
        "targetProfessionals",
        "participantsCount",
        "footFalls",
        "registrations",
        "costOfVisit",
        "marketingObservation",
      ],
      "Meetings with Hospitals": [
        "institution",
        "location",
        "beds",
        "employees",
        "headOfHospital",
        "headContact",
        "headOfHR",
        "hrContact",
        "contactEmail",
        "costOfVisit",
        "marketingObservation",
      ],
      "Follow up with Hospitals": [
        "institution",
        "location",
        "activityDate",
        "feedbackFromClient",
        "modeOfMeeting",
        "costOfVisit",
        "marketingObservation",
      ],
    };

    // Show field only if activity is selected and field is in the map
    if (!activityType) return false;
    const allowed = map[activityType];
    if (!allowed) return false;
    return allowed.includes(field);
  };

  const isRequired = (field: string) => {
    return ["institution", "location"].includes(field);
  };

  useEffect(() => {
    async function loadReports() {
      const fetched = await fetchReportsForUser(user.uid);
      setReports(fetched);
    }
    loadReports();
  }, [user.uid]);

  const reportCount = useMemo(() => reports.length, [reports]);
  const recentReports = useMemo(() => reports.slice(0, 5), [reports]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage(null);

    // Only require the core identifying fields. Other fields are optional
    // because different activities require different detail columns.
    if (!activityType.trim() || !institution.trim() || !location.trim() || !activityDate) {
      setMessage("Please fill in activity, institution, location and date.");
      return;
    }

    setSubmitting(true);

    try {
      await createReport(
        user.uid,
        activityType,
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
        new Date(activityDate),
        extraFields
      );

      setActivityType("");
      setInstitution("");
      setLocation("");
      setNumberOfFinalYearStudents("");
      setHeadOfInstitute("");
      setHeadContact("");
      setSpocFromInstitute("");
      setSpocContact("");
      setSpocEmail("");
      setCostOfVisit("");
      setMarketingObservation("");
      setActivityDate(new Date().toISOString().slice(0, 10));
      setExtraFields({});
      setMessage("Report submitted successfully.");

      const updatedReports = await fetchReportsForUser(user.uid);
      setReports(updatedReports);
    } catch (error) {
      console.error(error);
      setMessage("Failed to submit report. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto min-h-screen max-w-5xl px-6 py-12">
      <div className="rounded-3xl border border-zinc-200 bg-white p-10 shadow-sm">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.24em] text-sky-600">Marketer portal</p>
            <h1 className="mt-3 text-3xl font-semibold text-zinc-950">
              Welcome back, {user.full_name}
            </h1>
            <p className="mt-2 text-sm text-zinc-600">
              Logged in as {user.email} · Role: {user.role}
            </p>
          </div>

          <button
            type="button"
            onClick={async () => {
              await logout();
              router.push("/login");
            }}
            className="rounded-2xl bg-zinc-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-zinc-800"
          >
            Sign out
          </button>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <section className="rounded-3xl border border-zinc-200 bg-zinc-50 p-6">
            <div className="mb-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-zinc-950">Submit activity report</h2>
                <p className="mt-2 text-sm text-zinc-600">
                  Record place name, activity details, and the date of the activity.
                </p>
              </div>
              <span className="rounded-full bg-sky-600 px-3 py-1 text-sm font-semibold text-white">
                {reportCount} reports
              </span>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <label className="block">
                <span className="text-sm font-medium text-zinc-700">Activity</span>
                <select
                  value={activityType}
                  onChange={(event) => setActivityType(event.target.value)}
                  required
                  className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                >
                  <option value="">Select an activity</option>
                  <option value="Meetings with Institutes">Meetings with Institutes</option>
                  <option value="Follow up with Institutes">Follow up with Institutes</option>
                  <option value="Campaigns conducted">Campaigns conducted</option>
                  <option value="Participation in conferences">Participation in conferences</option>
                  <option value="Meetings with Hospitals">Meetings with Hospitals</option>
                  <option value="Follow up with Hospitals">Follow up with Hospitals</option>
                </select>
              </label>

              {isVisible("institution") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">Institution</span>
                  <input
                    type="text"
                    value={institution}
                    onChange={(event) => setInstitution(event.target.value)}
                    required={isRequired("institution")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("location") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">Location</span>
                  <input
                    type="text"
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                    required={isRequired("location")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("numberOfFinalYearStudents") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">Number of final year students</span>
                  <input
                    type="text"
                    value={numberOfFinalYearStudents}
                    onChange={(event) => setNumberOfFinalYearStudents(event.target.value)}
                    required={isRequired("numberOfFinalYearStudents")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("studentsAttended") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">Number of students attended</span>
                  <input
                    type="text"
                    value={extraFields["studentsAttended"] || ""}
                    onChange={(e) => setExtraFields((p) => ({ ...p, studentsAttended: e.target.value }))}
                    required={isRequired("studentsAttended")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("studentsRegistered") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">Number of students registered</span>
                  <input
                    type="text"
                    value={extraFields["studentsRegistered"] || ""}
                    onChange={(e) => setExtraFields((p) => ({ ...p, studentsRegistered: e.target.value }))}
                    required={isRequired("studentsRegistered")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("headOfInstitute") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">Head of Institute</span>
                  <input
                    type="text"
                    value={headOfInstitute}
                    onChange={(event) => setHeadOfInstitute(event.target.value)}
                    required={isRequired("headOfInstitute")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("headOfHospital") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">Head of Hospital</span>
                  <input
                    type="text"
                    value={extraFields["headOfHospital"] || ""}
                    onChange={(e) => setExtraFields((p) => ({ ...p, headOfHospital: e.target.value }))}
                    required={isRequired("headOfHospital")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("beds") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">Number of beds</span>
                  <input
                    type="text"
                    value={extraFields["beds"] || ""}
                    onChange={(e) => setExtraFields((p) => ({ ...p, beds: e.target.value }))}
                    required={isRequired("beds")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("employees") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">Number of employees</span>
                  <input
                    type="text"
                    value={extraFields["employees"] || ""}
                    onChange={(e) => setExtraFields((p) => ({ ...p, employees: e.target.value }))}
                    required={isRequired("employees")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("headContact") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">Head contact</span>
                  <input
                    type="text"
                    value={headContact}
                    onChange={(event) => setHeadContact(event.target.value)}
                    required={isRequired("headContact")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("spocFromInstitute") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">SPOC from Institute</span>
                  <input
                    type="text"
                    value={spocFromInstitute}
                    onChange={(event) => setSpocFromInstitute(event.target.value)}
                    required={isRequired("spocFromInstitute")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("spocContact") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">SPOC contact</span>
                  <input
                    type="text"
                    value={spocContact}
                    onChange={(event) => setSpocContact(event.target.value)}
                    required={isRequired("spocContact")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("spocEmail") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">SPOC email</span>
                  <input
                    type="email"
                    value={spocEmail}
                    onChange={(event) => setSpocEmail(event.target.value)}
                    required={isRequired("spocEmail")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("costOfVisit") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">Cost of visit</span>
                  <input
                    type="text"
                    value={costOfVisit}
                    onChange={(event) => setCostOfVisit(event.target.value)}
                    required={isRequired("costOfVisit")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("conferenceName") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">Conference name</span>
                  <input
                    type="text"
                    value={extraFields["conferenceName"] || ""}
                    onChange={(e) => setExtraFields((p) => ({ ...p, conferenceName: e.target.value }))}
                    required={isRequired("conferenceName")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("targetProfessionals") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">Target professionals</span>
                  <input
                    type="text"
                    value={extraFields["targetProfessionals"] || ""}
                    onChange={(e) => setExtraFields((p) => ({ ...p, targetProfessionals: e.target.value }))}
                    required={isRequired("targetProfessionals")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("participantsCount") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">No. of participants</span>
                  <input
                    type="text"
                    value={extraFields["participantsCount"] || ""}
                    onChange={(e) => setExtraFields((p) => ({ ...p, participantsCount: e.target.value }))}
                    required={isRequired("participantsCount")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("footFalls") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">Foot falls</span>
                  <input
                    type="text"
                    value={extraFields["footFalls"] || ""}
                    onChange={(e) => setExtraFields((p) => ({ ...p, footFalls: e.target.value }))}
                    required={isRequired("footFalls")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("registrations") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">No. of registrations</span>
                  <input
                    type="text"
                    value={extraFields["registrations"] || ""}
                    onChange={(e) => setExtraFields((p) => ({ ...p, registrations: e.target.value }))}
                    required={isRequired("registrations")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("feedbackFromClient") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">Feedback from Client</span>
                  <textarea
                    value={extraFields["feedbackFromClient"] || ""}
                    onChange={(e) => setExtraFields((p) => ({ ...p, feedbackFromClient: e.target.value }))}
                    required={isRequired("feedbackFromClient")}
                    rows={2}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("modeOfMeeting") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">Mode of meeting</span>
                  <input
                    type="text"
                    value={extraFields["modeOfMeeting"] || ""}
                    onChange={(e) => setExtraFields((p) => ({ ...p, modeOfMeeting: e.target.value }))}
                    required={isRequired("modeOfMeeting")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("listOfStudents") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">List of students captured</span>
                  <textarea
                    value={extraFields["listOfStudents"] || ""}
                    onChange={(e) => setExtraFields((p) => ({ ...p, listOfStudents: e.target.value }))}
                    required={isRequired("listOfStudents")}
                    rows={3}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("headOfHR") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">Head of HR</span>
                  <input
                    type="text"
                    value={extraFields["headOfHR"] || ""}
                    onChange={(e) => setExtraFields((p) => ({ ...p, headOfHR: e.target.value }))}
                    required={isRequired("headOfHR")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("hrContact") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">HR Contact</span>
                  <input
                    type="text"
                    value={extraFields["hrContact"] || ""}
                    onChange={(e) => setExtraFields((p) => ({ ...p, hrContact: e.target.value }))}
                    required={isRequired("hrContact")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("contactEmail") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">Email of contact</span>
                  <input
                    type="email"
                    value={extraFields["contactEmail"] || ""}
                    onChange={(e) => setExtraFields((p) => ({ ...p, contactEmail: e.target.value }))}
                    required={isRequired("contactEmail")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("marketingObservation") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">Marketing observation</span>
                  <textarea
                    value={marketingObservation}
                    onChange={(event) => setMarketingObservation(event.target.value)}
                    maxLength={1000}
                    required={isRequired("marketingObservation")}
                    rows={4}
                    className="mt-2 w-full rounded-3xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {isVisible("activityDate") && (
                <label className="block">
                  <span className="text-sm font-medium text-zinc-700">Activity date</span>
                  <input
                    type="date"
                    value={activityDate}
                    onChange={(event) => setActivityDate(event.target.value)}
                    required={isRequired("activityDate")}
                    className="mt-2 w-full rounded-2xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 outline-none focus:border-sky-500 focus:ring-2 focus:ring-sky-200"
                  />
                </label>
              )}

              {message ? <p className="text-sm text-zinc-700">{message}</p> : null}

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center rounded-2xl bg-sky-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-sky-300"
              >
                {submitting ? "Submitting..." : "Submit report"}
              </button>
            </form>
          </section>

          <section className="rounded-3xl border border-zinc-200 bg-zinc-50 p-6">
            <div className="mb-4 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-semibold text-zinc-950">Recent activity reports</h2>
                <p className="mt-2 text-sm text-zinc-600">
                  Your latest reports are shown here. This list updates after each submission.
                </p>
              </div>
              {selectedReport ? (
                <button
                  type="button"
                  onClick={() => setSelectedReport(null)}
                  className="rounded-2xl border border-zinc-200 bg-white px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-100"
                >
                  Clear selection
                </button>
              ) : null}
            </div>

            {selectedReport ? (
              <div className="mt-6">
                <ReportDetails
                  report={selectedReport}
                  onClose={() => setSelectedReport(null)}
                />
              </div>
            ) : recentReports.length === 0 ? (
              <div className="mt-6 rounded-3xl border border-dashed border-zinc-300 p-6 text-sm text-zinc-600">
                No activity reports yet. Submit your first report to see it appear here.
              </div>
            ) : (
              <div className="mt-6 space-y-4">
                {recentReports.map((report) => (
                  <article
                    key={report.id}
                    onClick={() => setSelectedReport(report)}
                    className="cursor-pointer rounded-3xl border border-zinc-200 bg-white p-4 transition hover:border-sky-300 hover:shadow-sm"
                  >
                    <div className="flex items-center justify-between gap-3 text-sm text-zinc-500">
                      <span>
                        {report.activity_date instanceof Timestamp
                          ? report.activity_date.toDate().toLocaleDateString()
                          : new Date(report.activity_date as any).toLocaleDateString()}
                      </span>
                      <span className="rounded-full bg-zinc-100 px-3 py-1 text-xs font-semibold text-zinc-700">
                        Submitted
                      </span>
                    </div>
                    <h3 className="mt-3 text-base font-semibold text-zinc-950">
                      {report.institution}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-zinc-600">
                      {report.marketing_observation}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
