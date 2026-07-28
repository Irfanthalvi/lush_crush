import { useEffect, useState } from "react";
import { Mail, Phone, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import toast from "react-hot-toast";
import {
  setupRecaptcha,
  sendOtp,
  formatPhoneNumber,
} from "@/services/authService";

const LoginForm = ({ setActive, setConfirmationResult, setAuthData }) => {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    document.title = "Login — POS System";
  }, []);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (sending) return;

    const formattedPhone = formatPhoneNumber(phone);
    if (!formattedPhone || formattedPhone.length < 10) {
      toast.error("Please enter a valid phone number (e.g. 03XX-XXXXXXX)");
      return;
    }

    setSending(true);
    try {
      if (setAuthData) {
        setAuthData({ email: email.trim(), phone: formattedPhone });
      }

      const recaptchaVerifier = setupRecaptcha("login-otp-btn");
      const result = await sendOtp(formattedPhone, recaptchaVerifier);
      setConfirmationResult(result);

      toast.success("OTP sent successfully! ✉️");
      setActive("otp");
    } catch (error) {
      console.error("Login send OTP error:", error);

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
        className="h-12 mb-6 invert"
      />
      <h2 className="text-3xl font-bold mb-2 text-center text-white">POS Sign In</h2>
      <p className="text-white/80 text-sm mb-8 text-center max-w-sm">
        Enter your phone number to receive a verification code
      </p>

      <form onSubmit={handleLoginSubmit} className="w-full max-w-md space-y-4">
        {/* Email Address (Optional) */}
        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-white text-sm font-medium">
            Email Address <span className="text-white/50 text-xs">(Optional)</span>
          </Label>
          <div className="relative">
            <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/60" />
            <Input
              id="email"
              type="email"
              placeholder="user@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 bg-black/40 text-white border-white/30 placeholder:text-white/50 focus:bg-black/60 focus:border-white/60 focus:ring-white/20 h-11"
              disabled={sending}
            />
          </div>
        </div>

        {/* Phone Number (Required for OTP) */}
        <div className="space-y-1.5">
          <Label htmlFor="phone" className="text-white text-sm font-medium">
            Phone Number <span className="text-red-400">*</span>
          </Label>
          <div className="relative">
            <Phone size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/60" />
            <Input
              id="phone"
              type="tel"
              placeholder="03XX-XXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="pl-10 bg-black/40 text-white border-white/30 placeholder:text-white/50 focus:bg-black/60 focus:border-white/60 focus:ring-white/20 h-11"
              disabled={sending}
            />
          </div>
        </div>

        <Button
          id="login-otp-btn"
          type="submit"
          disabled={sending}
          className="w-full text-base py-6 bg-black/40 text-white border border-white/30 hover:bg-black/60 hover:text-white font-semibold transition-colors disabled:opacity-50 mt-2 cursor-pointer"
        >
          {sending ? (
            <>
              <Loader2 size={18} className="mr-2 animate-spin text-white" />
              Sending OTP...
            </>
          ) : (
            "Send Verification Code"
          )}
        </Button>
      </form>

      <p className="mt-8 text-sm text-white/70">
        Not a member?{" "}
        <Button
          variant="link"
          type="button"
          onClick={() => setActive("register")}
          className="text-sm font-semibold p-0 h-auto text-white hover:underline ml-1 cursor-pointer"
        >
          Register now
        </Button>
      </p>
    </div>
  );
};

export default LoginForm;
