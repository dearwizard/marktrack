import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  type UserCredential,
  updatePassword,
  reauthenticateWithCredential,
  EmailAuthProvider,
} from "firebase/auth";
import {
  doc,
  getDoc,
  setDoc,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db, getSecondaryAuth } from "@/lib/firebase";

export type AppUser = {
  uid: string;
  email: string;
  full_name: string;
  role: "marketer" | "admin";
  disabled: boolean;
  created_at: any;
};

export async function loginWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function registerWithEmail(
  full_name: string,
  email: string,
  password: string,
  role: "marketer" | "admin" = "marketer"
) {
  const secondaryAuth = getSecondaryAuth();
  const credential: UserCredential = await createUserWithEmailAndPassword(
    secondaryAuth,
    email,
    password
  );

  if (!credential.user.uid) {
    throw new Error("Failed to create user account.");
  }

  await setDoc(doc(db, "users", credential.user.uid), {
    uid: credential.user.uid,
    email,
    full_name,
    role,
    disabled: false,
    created_at: serverTimestamp(),
  });

  return credential;
}

export async function logout() {
  return firebaseSignOut(auth);
}

export async function fetchUserProfile(uid: string) {
  const snapshot = await getDoc(doc(db, "users", uid));
  if (!snapshot.exists()) {
    return null;
  }
  return snapshot.data() as AppUser;
}

export async function changeUserPassword(currentPassword: string, newPassword: string) {
  const user = auth.currentUser;
  if (!user) {
    throw new Error("No authenticated user found. Please sign in again.");
  }
  if (!user.email) {
    throw new Error("User has no email associated. Cannot change password.");
  }

  // Reauthenticate the user with their current password
  const credential = EmailAuthProvider.credential(user.email, currentPassword);
  await reauthenticateWithCredential(user, credential);

  // Update to the new password
  await updatePassword(user, newPassword);
}
