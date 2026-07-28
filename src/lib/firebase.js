/**
 * Firebase Configuration — Single initialization
 * Compatible with Next.js (process.env.NEXT_PUBLIC_*) and Vite (import.meta.env.VITE_*)
 */
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const getEnv = (nextKey, viteKey, fallback) => {
  if (typeof process !== "undefined" && process.env && process.env[nextKey]) {
    return process.env[nextKey];
  }
  try {
    if (typeof import.meta !== "undefined" && import.meta.env && import.meta.env[viteKey]) {
      return import.meta.env[viteKey];
    }
  } catch (e) {
    // import.meta not available in non-ESM
  }
  return fallback;
};

const firebaseConfig = {
  apiKey: getEnv("NEXT_PUBLIC_FIREBASE_API_KEY", "VITE_FIREBASE_API_KEY", "AIzaSyArMsXI82H_zCplExiWs0pUj-SNJefJ8VY"),
  authDomain: getEnv("NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN", "VITE_FIREBASE_AUTH_DOMAIN", "lush-crush-ice-pop.firebaseapp.com"),
  projectId: getEnv("NEXT_PUBLIC_FIREBASE_PROJECT_ID", "VITE_FIREBASE_PROJECT_ID", "lush-crush-ice-pop"),
  storageBucket: getEnv("NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET", "VITE_FIREBASE_STORAGE_BUCKET", "lush-crush-ice-pop.firebasestorage.app"),
  messagingSenderId: getEnv("NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID", "VITE_FIREBASE_MESSAGING_SENDER_ID", "981956403405"),
  appId: getEnv("NEXT_PUBLIC_FIREBASE_APP_ID", "VITE_FIREBASE_APP_ID", "1:981956403405:web:c20071f8e5021cf0990984"),
  measurementId: getEnv("NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID", "VITE_FIREBASE_MEASUREMENT_ID", "G-5Q0NY0EXNK"),
};

// Initialize Firebase only once
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
export default app;
