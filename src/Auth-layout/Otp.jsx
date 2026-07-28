import React, { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, ShieldCheck } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
import {
  verifyOtp,
  saveUserToFirestore,
} from "@/services/authService";

const Otp = ({ confirmationResult, setActive, authData }) => {
  const navigate = useNavigate();
  const [otpArray, setOtpArray] = useState(["", "", "", "", "", ""]);
  const [verifying, setVerifying] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    document.title = "Verify OTP — POS System";
    inputRefs.current = inputRefs.current.slice(0, 6);
    setTimeout(() => inputRefs.current[0]?.focus(), 100);
  }, []);

  const handleChange = (e, index) => {
    const value = e.target.value;
    if (/^\d?$/.test(value)) {
      const newOtp = [...otpArray];
      newOtp[index] = value;
      setOtpArray(newOtp);
      if (value && index < 5) {
        inputRefs.current[index + 1]?.focus();
      }
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !otpArray[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (pasted.length > 0) {
      const newOtp = [...otpArray];
      for (let i = 0; i < 6; i++) {
        newOtp[i] = pasted[i] || "";
      }
      setOtpArray(newOtp);
      const focusIndex = Math.min(pasted.length, 5);
      inputRefs.current[focusIndex]?.focus();
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (verifying) return;

    const otpCode = otpArray.join("");
    if (otpCode.length !== 6) {
      toast.error("Please enter the complete 6-digit OTP.");
      return;
    }

    if (!confirmationResult) {
      toast.error("Session expired. Please request a new OTP.");
      setActive("login");
      return;
    }

    setVerifying(true);
    try {
      // 1. Verify OTP with Firebase Auth
      const result = await verifyOtp(confirmationResult, otpCode);

      // 2. Save user profile to Firestore (now that user is authenticated!)
      if (result && result.user) {
        await saveUserToFirestore(result.user, {
          fullName: authData?.fullName || "",
          email: authData?.email || "",
        });
      }

      toast.success("Login successful! Welcome. 🎉");
      navigate("/creamy-range-popsicles", { replace: true });
    } catch (error) {
      console.error("Verify OTP error:", error);

      const code = error?.code || "";
      if (code === "auth/invalid-verification-code") {
        toast.error("Invalid OTP code. Please check and try again.");
      } else if (code === "auth/code-expired") {
        toast.error("OTP code expired. Please request a new code.");
      } else if (code === "auth/network-request-failed") {
        toast.error("Network error. Check internet connection.");
      } else {
        toast.error(error.message || "OTP verification failed.");
      }
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = () => {
    setOtpArray(["", "", "", "", "", ""]);
    setActive("login");
    toast("Redirecting to request new OTP...", { icon: "🔄" });
  };

  return (
    <div className="w-full h-full flex flex-col justify-center items-center bg-transparent text-white px-4 py-10">
      <div className="p-3 rounded-full bg-black/40 border border-white/30 mb-5">
        <ShieldCheck size={32} className="text-white" />
      </div>
      <h2 className="text-3xl font-bold mb-2 text-center text-white">
        Verify Phone Number
      </h2>
      <p className="text-white/80 text-sm mb-8 text-center max-w-sm">
        Enter the 6-digit code sent to your mobile phone
      </p>

      <form onSubmit={handleVerify} className="w-full max-w-md space-y-6">
        <div>
          <Label className="text-sm text-center block mb-4 text-white font-medium">
            Enter 6-Digit OTP
          </Label>

          <div className="flex justify-center gap-2" onPaste={handlePaste}>
            {otpArray.map((digit, index) => (
              <input
                key={index}
                ref={(el) => (inputRefs.current[index] = el)}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={1}
                value={digit}
                onChange={(e) => handleChange(e, index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
                disabled={verifying}
                className="w-11 h-12 text-center text-lg font-bold rounded-md border bg-black/40 text-white border-white/30 placeholder:text-white/30 focus:outline-none focus:border-white/60 focus:bg-black/60 disabled:opacity-50 transition-colors"
              />
            ))}
          </div>
        </div>

        <Button
          type="submit"
          disabled={verifying}
          className="w-full text-base py-6 bg-black/40 text-white border border-white/30 hover:bg-black/60 hover:text-white font-semibold transition-colors disabled:opacity-50 cursor-pointer"
        >
          {verifying ? (
            <>
              <Loader2 size={18} className="mr-2 animate-spin text-white" />
              Verifying OTP...
            </>
          ) : (
            "Verify OTP & Continue"
          )}
        </Button>
      </form>

      <p className="mt-8 text-sm text-white/70">
        Didn't get code?{" "}
        <Button
          type="button"
          variant="link"
          onClick={handleResend}
          disabled={verifying}
          className="p-0 h-auto text-sm font-semibold text-white hover:underline ml-1 cursor-pointer"
        >
          Resend OTP
        </Button>
      </p>
    </div>
  );
};

export default Otp;
