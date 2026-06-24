import {
  collection,
  getDocs,
  orderBy,
  query,
  Timestamp,
  doc,
  updateDoc,
  onSnapshot,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { ActivityReport } from "@/lib/reports";

export async function fetchAllReports(): Promise<ActivityReport[]> {
  const reportsQuery = query(
    collection(db, "reports"),
    orderBy("submitted_at", "desc")
  );
  const snapshot = await getDocs(reportsQuery);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<ActivityReport, "id">),
  }));
}

export function subscribeToReports(callback: (reports: ActivityReport[]) => void) {
  const reportsQuery = query(
    collection(db, "reports"),
    orderBy("submitted_at", "desc")
  );
  const unsubscribe = onSnapshot(
    reportsQuery,
    (snapshot) => {
      const results = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Omit<ActivityReport, "id">),
      }));
      callback(results);
    },
    (error) => {
      // Handle permission errors gracefully to avoid uncaught console errors
      const msg = (error && (error.code || error.message)) || String(error);
      if (msg && String(msg).includes('permission-denied')) {
        console.warn('Reports subscription permission denied:', error);
        // Inform caller with empty list so UI can show fallback state
        try {
          callback([]);
        } catch (e) {
          // swallow
        }
      } else {
        console.error('Reports subscription error:', error);
      }
    }
  );
  return unsubscribe;
}

export async function fetchAllUsers() {
  const usersQuery = query(collection(db, "users"));
  const snapshot = await getDocs(usersQuery);
  return snapshot.docs.map((doc) => ({
    uid: doc.id,
    ...(doc.data() as any),
  }));
}

export async function updateUserStatus(uid: string, disabled: boolean) {
  await updateDoc(doc(db, "users", uid), {
    disabled,
  });
}

export function computeMetrics(reports: ActivityReport[]) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const todayReports = reports.filter((report) => {
    const reportDate =
      report.submitted_at instanceof Timestamp
        ? report.submitted_at.toDate()
        : new Date(report.submitted_at as any);
    return reportDate >= today;
  });

  const uniqueInstitutions = new Set(reports.map((r) => r.institution));
  const uniqueMarketers = new Set(reports.map((r) => r.user_id));

  return {
    reportsToday: todayReports.length,
    activeInstitutions: uniqueInstitutions.size,
    activeMarketers: uniqueMarketers.size,
  };
}

export function filterReports(
  reports: ActivityReport[],
  searchInstitution: string,
  selectedMarketer: string | null,
  startDate: Date | null,
  endDate: Date | null
): ActivityReport[] {
  return reports.filter((report) => {
    const institutionValue = report.institution ?? "";
    const searchValue = searchInstitution ?? "";

    const matchesInstitution = institutionValue
      .toLowerCase()
      .includes(searchValue.toLowerCase());

    const matchesMarketer = !selectedMarketer || report.user_id === selectedMarketer;

    let matchesDateRange = true;
    if (startDate || endDate) {
      const reportDate =
        report.submitted_at instanceof Timestamp
          ? report.submitted_at.toDate()
          : new Date(report.submitted_at as any);

      if (startDate && reportDate < startDate) matchesDateRange = false;
      if (endDate && reportDate > endDate) matchesDateRange = false;
    }

    return matchesInstitution && matchesMarketer && matchesDateRange;
  });
}
