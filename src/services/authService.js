/**
 * Auth Service — Firebase Email/Password Auth + Firestore Admin OTP Verification
 */
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

/**
 * Register new user with Email & Password and store profile in Firestore users/{uid}
 */
export async function registerUserWithEmailPassword({ fullName, email, password, phone }) {
  // 1. Create Firebase Auth user
  const userCredential = await createUserWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );
  const user = userCredential.user;

  // 2. Save user profile into Firestore `users/{uid}`
  if (user && user.uid) {
    const userRef = doc(db, "users", user.uid);
    await setDoc(
      userRef,
      {
        uid: user.uid,
        name: fullName.trim(),
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone ? phone.trim() : "",
        phoneNumber: phone ? phone.trim() : "",
        createdAt: serverTimestamp(),
        lastLogin: serverTimestamp(),
        role: "cashier",
      },
      { merge: true }
    );
  }

  return userCredential;
}

/**
 * Login user with Email & Password
 */
export async function loginUserWithEmailPassword(email, password) {
  const userCredential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  // Update lastLogin timestamp in Firestore
  if (userCredential.user?.uid) {
    try {
      const userRef = doc(db, "users", userCredential.user.uid);
      await setDoc(userRef, { lastLogin: serverTimestamp() }, { merge: true });
    } catch (e) {
      console.warn("Could not update lastLogin:", e);
    }
  }

  return userCredential;
}

/**
 * Fetch latest Admin OTP from Firestore settings/security (loginOtp)
 * and compare with entered OTP.
 */
export async function verifyAdminOtp(enteredOtp) {
  try {
    const securityRef = doc(db, "settings", "security");
    const securitySnap = await getDoc(securityRef);

    if (!securitySnap.exists()) {
      return {
        success: false,
        message: "Security settings not configured in Firestore (settings/security missing).",
      };
    }

    const data = securitySnap.data();
    const adminOtp = String(data.loginOtp || "").trim();
    const userOtp = String(enteredOtp || "").trim();

    if (!adminOtp) {
      return {
        success: false,
        message: "Admin OTP is not set in settings/security.",
      };
    }

    if (userOtp === adminOtp) {
      // Mark session verified
      sessionStorage.setItem("otpVerified", "true");
      return { success: true };
    } else {
      return {
        success: false,
        message: "Invalid OTP. Please enter the correct Admin OTP.",
      };
    }
  } catch (error) {
    console.error("Error fetching Firestore admin OTP:", error);
    return {
      success: false,
      message: error.message || "Failed to verify OTP from server.",
    };
  }
}

/**
 * Check if current session has verified OTP
 */
export function isOtpVerified() {
  return sessionStorage.getItem("otpVerified") === "true";
}

/**
 * Clear session and sign out from Firebase
 */
export async function logoutUser() {
  sessionStorage.removeItem("otpVerified");
  await signOut(auth);
}

// Aliases for compatibility
export {
  loginUserWithEmailPassword as loginUser,
  registerUserWithEmailPassword as registerUser,
  verifyAdminOtp as verifyOtpCode,
};
