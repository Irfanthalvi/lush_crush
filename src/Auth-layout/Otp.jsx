import React, { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Loader2, KeyRound } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import toast from "react-hot-toast";
import { verifyAdminOtp } from "@/services/authService";

const Otp = ({ setActive }) => {
  const navigate = useNavigate();
  const [otpArray, setOtpArray] = useState(["", "", "", "", "", ""]);
  const [verifying, setVerifying] = useState(false);
  const inputRefs = useRef([]);

  useEffect(() => {
    document.title = "Verify Admin OTP — POS System";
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
      toast.error("Please enter the complete 6-digit Admin OTP.");
      return;
    }

    setVerifying(true);
    try {
      toast.loading("Verifying Admin OTP...", { id: "otp-verify" });
      const result = await verifyAdminOtp(otpCode);
      toast.dismiss("otp-verify");

      if (result.success) {
        toast.success("Admin OTP verified successfully! Opening POS Dashboard. 🎉");
        navigate("/creamy-range-popsicles", { replace: true });
      } else {
        toast.error(result.message || "Invalid Admin OTP. Access denied.");
      }
    } catch (error) {
      toast.dismiss("otp-verify");
      console.error("OTP verification error:", error);
      toast.error(error.message || "Failed to verify OTP.");
    } finally {
      setVerifying(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col justify-center items-center bg-transparent text-foreground px-4 py-10">
      <div className="p-3 rounded-full bg-card border border-border mb-5">
        <KeyRound size={32} className="text-primary" />
      </div>
      <h2 className="text-3xl font-bold mb-2 text-center text-foreground">
        Admin Security Verification
      </h2>
      <p className="text-muted-foreground text-sm mb-8 text-center max-w-sm">
        Enter the system Admin OTP to access POS Dashboard
      </p>

      <form onSubmit={handleVerify} className="w-full max-w-md space-y-6">
        <div>
          <Label className="text-sm text-center block mb-4 text-foreground font-medium">
            Enter 6-Digit Admin OTP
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
                className="w-11 h-12 text-center text-lg font-bold rounded-md border bg-card text-card-foreground border-border focus:ring-2 focus:ring-ring focus:outline-none disabled:opacity-50 transition-colors"
              />
            ))}
          </div>
        </div>

        <Button
          type="submit"
          disabled={verifying}
          className="w-full text-base py-6 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold transition-colors disabled:opacity-50 cursor-pointer shadow-sm"
        >
          {verifying ? (
            <>
              <Loader2 size={18} className="mr-2 animate-spin text-primary-foreground" />
              Verifying OTP...
            </>
          ) : (
            "Verify & Open Dashboard"
          )}
        </Button>
      </form>

      {setActive && (
        <p className="mt-8 text-sm text-muted-foreground">
          Want to change account?{" "}
          <Button
            type="button"
            variant="link"
            onClick={() => setActive("login")}
            disabled={verifying}
            className="p-0 h-auto text-sm font-semibold text-primary hover:underline ml-1 cursor-pointer"
          >
            Back to Sign In
          </Button>
        </p>
      )}
    </div>
  );
};

export default Otp;
