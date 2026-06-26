import { doc, getDoc, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";

export interface MonthlyTarget {
  reach: number;
  reports: number;
}

export interface TargetsData {
  [monthKey: string]: MonthlyTarget;
}

export const DEFAULT_TARGETS: TargetsData = {};

export async function fetchExpectedTargets(category: 'institutes' | 'hospitals'): Promise<TargetsData> {
  try {
    const docRef = doc(db, "targets", category);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as TargetsData;
    }
    // Fallback to legacy global targets if category-specific target is not set
    const legacyRef = doc(db, "targets", "global");
    const legacySnap = await getDoc(legacyRef);
    if (legacySnap.exists()) {
      return legacySnap.data() as TargetsData;
    }
  } catch (error) {
    console.error(`Failed to fetch ${category} expected targets from Firestore:`, error);
  }
  return DEFAULT_TARGETS;
}

export async function saveExpectedTargets(category: 'institutes' | 'hospitals', targets: TargetsData): Promise<void> {
  const docRef = doc(db, "targets", category);
  await setDoc(docRef, targets);
}
