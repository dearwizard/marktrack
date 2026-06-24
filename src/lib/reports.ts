import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  Timestamp,
  where,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export type ActivityReport = {
  id: string;
  user_id: string;
  activity_type: string;
  institution: string;
  location: string;
  number_of_final_year_students: string;
  head_of_institute: string;
  head_contact: string;
  spoc_from_institute: string;
  spoc_contact: string;
  spoc_email: string;
  cost_of_visit: string;
  marketing_observation: string;
  activity_date: Timestamp;
  submitted_at: Timestamp;
  extra_fields?: Record<string, string>;
};

export async function createReport(
  userId: string,
  activityType: string,
  institution: string,
  location: string,
  numberOfFinalYearStudents: string,
  headOfInstitute: string,
  headContact: string,
  spocFromInstitute: string,
  spocContact: string,
  spocEmail: string,
  costOfVisit: string,
  marketingObservation: string,
  activityDate: Date,
  extraFields?: Record<string, string>
) {
  const currentUser = auth.currentUser;
  if (!currentUser || currentUser.uid !== userId) {
    throw new Error("Authenticated user does not match report owner.");
  }

  const reportRef = await addDoc(collection(db, "reports"), {
    user_id: userId,
    activity_type: activityType,
    institution: institution.trim(),
    location: location.trim(),
    number_of_final_year_students: numberOfFinalYearStudents.trim(),
    head_of_institute: headOfInstitute.trim(),
    head_contact: headContact.trim(),
    spoc_from_institute: spocFromInstitute.trim(),
    spoc_contact: spocContact.trim(),
    spoc_email: spocEmail.trim(),
    cost_of_visit: costOfVisit.trim(),
    marketing_observation: marketingObservation.trim(),
    activity_date: Timestamp.fromDate(activityDate),
    submitted_at: Timestamp.now(),
    extra_fields: extraFields ?? {},
  });
  return reportRef.id;
}

export async function fetchReportsForUser(userId: string) {
  const reportsQuery = query(
    collection(db, "reports"),
    where("user_id", "==", userId),
    orderBy("submitted_at", "desc")
  );
  const snapshot = await getDocs(reportsQuery);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<ActivityReport, "id">),
  }));
}
