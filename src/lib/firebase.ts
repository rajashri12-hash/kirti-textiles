import { getApp, getApps, initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";
import { connectStorageEmulator, getStorage } from "firebase/storage";

// Firebase web config is public by design (it identifies the project; it does
// not grant access). Access is enforced by firestore.rules and storage.rules.
// Values can be overridden with NEXT_PUBLIC_FIREBASE_* environment variables.
const firebaseConfig = {
  apiKey:
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ??
    "AIzaSyAuRB_Bl0Fh4qUSxMqYhRjA-4FD_r8GsEc",
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ??
    "kirti-textiles.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "kirti-textiles",
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ??
    "kirti-textiles.firebasestorage.app",
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "734395647491",
  appId:
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID ??
    "1:734395647491:web:0049c3b8d1640e24f6b036",
};

export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);
export const storage = getStorage(app);

// Local development against the Firebase Emulator Suite (see README).
const g = globalThis as { __kirtiEmulators?: boolean };
if (process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATORS === "true" && !g.__kirtiEmulators) {
  g.__kirtiEmulators = true;
  connectAuthEmulator(auth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFirestoreEmulator(db, "127.0.0.1", 8085);
  connectStorageEmulator(storage, "127.0.0.1", 9199);
}
