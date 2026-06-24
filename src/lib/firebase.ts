import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, connectAuthEmulator } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";
import { getAnalytics, isSupported as analyticsIsSupported } from "firebase/analytics";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

const missingConfig = Object.entries(firebaseConfig)
  .filter(([, value]) => !value)
  .map(([key]) => key);

if (missingConfig.length > 0) {
  throw new Error(
    `Firebase configuration missing for: ${missingConfig.join(", ")}. ` +
      "Make sure .env.local defines all NEXT_PUBLIC_FIREBASE_* values and restart the dev server."
  );
}

const app = !getApps().length ? initializeApp(firebaseConfig as any) : getApp();

if (typeof window !== "undefined") {
  console.debug("Firebase config loaded in browser:", {
    apiKey: firebaseConfig.apiKey,
    authDomain: firebaseConfig.authDomain,
    projectId: firebaseConfig.projectId,
  });
}

export const auth = getAuth(app);
export const db = getFirestore(app);

let secondaryAppInitialized = false;

export function getSecondaryAuth() {
  if (typeof window === "undefined") {
    throw new Error("Secondary Firebase auth can only be created in the browser.");
  }

  const secondaryApp = getApps().find((app) => app.name === "secondary") ?? initializeApp(firebaseConfig as any, "secondary");
  const secondaryAuth = getAuth(secondaryApp);

  if (!secondaryAppInitialized && process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_FIREBASE_EMULATOR === "true") {
    try {
      connectAuthEmulator(secondaryAuth, "http://localhost:9099", { disableWarnings: true });
    } catch (error: any) {
      console.debug("Secondary auth emulator not available");
    }
    secondaryAppInitialized = true;
  }

  return secondaryAuth;
}

if (process.env.NODE_ENV === "development" && process.env.NEXT_PUBLIC_FIREBASE_EMULATOR === "true") {
  if (typeof window !== "undefined") {
    try {
      connectAuthEmulator(auth, "http://localhost:9099", { disableWarnings: true });
    } catch (error: any) {
      // Auth emulator may not be available, continue without it
      console.debug("Auth emulator not available");
    }
  }
  try {
    connectFirestoreEmulator(db, "localhost", 8080);
  } catch (error: any) {
    // Emulator may already be connected, continue
    console.debug("Firestore emulator connection:", error.message);
  }
}

export async function initAnalytics() {
  if (typeof window === "undefined") return null;
  try {
    if (!(await analyticsIsSupported())) return null;
    return getAnalytics(app);
  } catch {
    return null;
  }
}

export default app;
