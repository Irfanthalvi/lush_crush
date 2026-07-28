import { useEffect, useState } from "react";
import { User, Mail, Phone, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import toast from "react-hot-toast";
import {
  setupRecaptcha,
  sendOtp,
  formatPhoneNumber,
} from "@/services/authService";

const Register = ({ setActive, setConfirmationResult, setAuthData }) => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    document.title = "Register — POS System";
  }, []);

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;

    if (!fullName.trim()) {
      toast.error("Please enter your Full Name.");
      return;
    }

    const formattedPhone = formatPhoneNumber(phone);
    if (!formattedPhone || formattedPhone.length < 10) {
      toast.error("Please enter a valid phone number (e.g. 03XX-XXXXXXX)");
      return;
    }

    setSending(true);
    try {
      if (setAuthData) {
        setAuthData({
          fullName: fullName.trim(),
          email: email.trim(),
          phone: formattedPhone,
        });
      }

      const recaptchaVerifier = setupRecaptcha("register-otp-btn");
      const result = await sendOtp(formattedPhone, recaptchaVerifier);
      setConfirmationResult(result);

      toast.success("OTP sent to your phone! ✉️");
      setActive("otp");
    } catch (error) {
      console.error("Register send OTP error:", error);

      const code = error?.code || "";
      if (code === "auth/invalid-phone-number") {
        toast.error("Invalid phone number format.");
      } else if (code === "auth/too-many-requests") {
        toast.error("Too many requests. Try again later.");
      } else if (code === "auth/network-request-failed") {
        toast.error("Network error. Check internet connection.");
      } else {
        toast.error(error.message || "Failed to send OTP.");
      }

      if (window.recaptchaVerifier) {
        try { window.recaptchaVerifier.clear(); } catch(e){}
        window.recaptchaVerifier = null;
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col justify-center items-center px-4 py-10 bg-transparent text-white">
      <img
        src="https://tailwindcss.com/plus-assets/img/logos/mark.svg"
        alt="Logo"
        className="h-12 mb-4 invert"
      />
      <h2 className="text-3xl font-bold mb-2 text-center text-white">Create Account</h2>
      <p className="text-white/80 text-sm mb-6 text-center max-w-sm">
        Register your details and receive a verification code
      </p>

      <form onSubmit={handleRegisterSubmit} className="w-full max-w-md space-y-4">
        {/* Full Name */}
        <div className="space-y-1.5">
          <Label htmlFor="reg-name" className="text-white text-sm font-medium">
            Full Name <span className="text-red-400">*</span>
          </Label>
          <div className="relative">
            <User size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/60" />
            <Input
              id="reg-name"
              type="text"
              placeholder="John Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="pl-10 bg-black/40 text-white border-white/30 placeholder:text-white/50 focus:bg-black/60 focus:border-white/60 focus:ring-white/20 h-10"
              disabled={sending}
            />
          </div>
        </div>

        {/* Email Address (Optional) */}
        <div className="space-y-1.5">
          <Label htmlFor="reg-email" className="text-white text-sm font-medium">
            Email Address <span className="text-white/50 text-xs">(Optional)</span>
          </Label>
          <div className="relative">
            <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/60" />
            <Input
              id="reg-email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 bg-black/40 text-white border-white/30 placeholder:text-white/50 focus:bg-black/60 focus:border-white/60 focus:ring-white/20 h-10"
              disabled={sending}
            />
          </div>
        </div>

        {/* Phone Number (Required) */}
        <div className="space-y-1.5">
          <Label htmlFor="reg-phone" className="text-white text-sm font-medium">
            Phone Number <span className="text-red-400">*</span>
          </Label>
          <div className="relative">
            <Phone size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/60" />
            <Input
              id="reg-phone"
              type="tel"
              placeholder="03XX-XXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="pl-10 bg-black/40 text-white border-white/30 placeholder:text-white/50 focus:bg-black/60 focus:border-white/60 focus:ring-white/20 h-10"
              disabled={sending}
            />
          </div>
        </div>

        <Button
          id="register-otp-btn"
          type="submit"
          disabled={sending}
          className="w-full text-base py-5 bg-black/40 text-white border border-white/30 hover:bg-black/60 hover:text-white font-semibold transition-colors disabled:opacity-50 mt-2 cursor-pointer"
        >
          {sending ? (
            <>
              <Loader2 size={18} className="mr-2 animate-spin text-white" />
              Sending OTP...
            </>
          ) : (
            "Register & Send Verification Code"
          )}
        </Button>
      </form>

      <p className="mt-6 text-sm text-white/70">
        Already have an account?{" "}
        <Button
          type="button"
          variant="link"
          onClick={() => setActive("login")}
          className="p-0 h-auto text-sm font-semibold text-white hover:underline ml-1 cursor-pointer"
        >
          Sign in
        </Button>
      </p>
    </div>
  );
};

export default Register;
