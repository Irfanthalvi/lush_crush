/**
 * Auth Service — Reliable Firebase Phone Authentication + Firestore user management
 */
import {
  signInWithPhoneNumber,
  RecaptchaVerifier,
  signOut,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

/**
 * Format phone number to E.164 standard (e.g. +923001234567)
 */
export function formatPhoneNumber(number) {
  if (!number) return "";
  const cleaned = number.replace(/[\s\-()]/g, "");
  if (/^\+92\d{10}$/.test(cleaned)) return cleaned;
  if (/^0\d{10}$/.test(cleaned)) return "+92" + cleaned.slice(1);
  if (/^\d{10}$/.test(cleaned)) return "+92" + cleaned;
  if (/^\+\d{10,15}$/.test(cleaned)) return cleaned;
  return cleaned;
}

/**
 * Setup invisible reCAPTCHA on a given button element
 * @param {string} buttonId - The DOM element ID for reCAPTCHA container
 * @returns {RecaptchaVerifier}
 */
export function setupRecaptcha(buttonId) {
  if (window.recaptchaVerifier) {
    try {
      window.recaptchaVerifier.clear();
    } catch (e) {
      // Ignore clear errors
    }
    window.recaptchaVerifier = null;
  }

  const verifier = new RecaptchaVerifier(auth, buttonId, {
    size: "invisible",
    callback: () => {
      // reCAPTCHA solved
    },
  });

  window.recaptchaVerifier = verifier;
  return verifier;
}

/**
 * Send OTP to the given phone number
 * @param {string} phoneNumber
 * @param {RecaptchaVerifier} recaptchaVerifier
 */
export async function sendOtp(phoneNumber, recaptchaVerifier) {
  const confirmationResult = await signInWithPhoneNumber(
    auth,
    phoneNumber,
    recaptchaVerifier
  );
  return confirmationResult;
}

/**
 * Verify OTP code with Firebase Auth
 */
export async function verifyOtp(confirmationResult, otpCode) {
  const result = await confirmationResult.confirm(otpCode);
  return result;
}

/**
 * Save user profile to Firestore `users/{uid}` after successful OTP verification
 * Works reliably because the user is authenticated at this point!
 */
export async function saveUserToFirestore(user, { fullName = "", email = "" } = {}) {
  if (!user || !user.uid) return;

  const userRef = doc(db, "users", user.uid);
  
  try {
    const userSnap = await getDoc(userRef);

    if (userSnap.exists()) {
      // Existing user — update lastLogin and optional fields
      const updateData = { lastLogin: serverTimestamp() };
      if (fullName && fullName.trim()) updateData.fullName = fullName.trim();
      if (email && email.trim()) updateData.email = email.trim().toLowerCase();
      await setDoc(userRef, updateData, { merge: true });
    } else {
      // New user — create document
      await setDoc(userRef, {
        uid: user.uid,
        fullName: fullName.trim() || "POS User",
        email: email.trim().toLowerCase() || "",
        phone: user.phoneNumber || "",
        phoneNumber: user.phoneNumber || "",
        createdAt: serverTimestamp(),
        lastLogin: serverTimestamp(),
        role: "cashier",
      });
    }
  } catch (error) {
    console.error("Firestore user doc error (continuing auth):", error);
    // Don't block login if Firestore fails
  }
}

/**
 * Sign out and clean up
 */
export async function logoutUser() {
  if (window.recaptchaVerifier) {
    try {
      window.recaptchaVerifier.clear();
    } catch (e) {}
    window.recaptchaVerifier = null;
  }
  await signOut(auth);
}
