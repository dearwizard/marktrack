import {
  addDoc,
  collection,
  getDocs,
  orderBy,
  query,
  Timestamp,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface Profile {
  id: string;
  type: 'institute' | 'hospital';
  name: string;
  location: string;
  created_by: string;
  created_by_name: string;
  created_at: Timestamp;
  details: Record<string, any>;
}

export async function createProfile(
  type: 'institute' | 'hospital',
  name: string,
  location: string,
  details: Record<string, any>,
  userId: string,
  userFullName: string
): Promise<string> {
  const profileRef = await addDoc(collection(db, "profiles"), {
    type,
    name: name.trim(),
    location: location.trim(),
    created_by: userId,
    created_by_name: userFullName,
    created_at: Timestamp.now(),
    details: details || {},
  });
  return profileRef.id;
}

export async function fetchAllProfiles(): Promise<Profile[]> {
  const profilesQuery = query(
    collection(db, "profiles"),
    orderBy("created_at", "desc")
  );
  const snapshot = await getDocs(profilesQuery);
  return snapshot.docs.map((doc) => ({
    id: doc.id,
    ...(doc.data() as Omit<Profile, "id">),
  }));
}
