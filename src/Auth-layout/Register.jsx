import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { User, Mail, Lock, Phone, Eye, EyeOff, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import toast from "react-hot-toast";
import { registerUserWithEmailPassword } from "@/services/authService";

const Register = ({ setActive }) => {
  const navigate = useNavigate();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = "Register — POS System";
  }, []);

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!fullName.trim()) {
      toast.error("Please enter your Full Name.");
      return;
    }

    if (!email.trim() || !email.includes("@")) {
      toast.error("Please enter a valid Email address.");
      return;
    }

    if (!password || password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      await registerUserWithEmailPassword({
        fullName: fullName.trim(),
        email: email.trim(),
        password,
        phone: phone.trim(),
      });

      toast.success("Account registered successfully! Please enter Admin OTP.");

      if (setActive) {
        setActive("otp");
      } else {
        navigate("/verify-otp");
      }
    } catch (error) {
      console.error("Register error:", error);
      const code = error?.code || "";

      if (code === "auth/email-already-in-use") {
        toast.error("This email is already registered. Please sign in.");
      } else if (code === "auth/invalid-email") {
        toast.error("Invalid email address format.");
      } else if (code === "auth/weak-password") {
        toast.error("Password should be at least 6 characters.");
      } else if (code === "auth/network-request-failed") {
        toast.error("Network error. Check internet connection.");
      } else {
        toast.error(error.message || "Failed to register account.");
      }
    } finally {
      setLoading(false);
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
        Register your account to access the POS system
      </p>

      <form onSubmit={handleRegisterSubmit} className="w-full max-w-md space-y-3.5">
        {/* Full Name */}
        <div className="space-y-1">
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
              disabled={loading}
              required
            />
          </div>
        </div>

        {/* Email Address */}
        <div className="space-y-1">
          <Label htmlFor="reg-email" className="text-white text-sm font-medium">
            Email Address <span className="text-red-400">*</span>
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
              disabled={loading}
              required
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1">
          <Label htmlFor="reg-password" className="text-white text-sm font-medium">
            Password <span className="text-red-400">*</span>
          </Label>
          <div className="relative">
            <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/60" />
            <Input
              id="reg-password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10 pr-10 bg-black/40 text-white border-white/30 placeholder:text-white/50 focus:bg-black/60 focus:border-white/60 focus:ring-white/20 h-10"
              disabled={loading}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        {/* Phone Number (Optional info) */}
        <div className="space-y-1">
          <Label htmlFor="reg-phone" className="text-white text-sm font-medium">
            Phone Number <span className="text-white/50 text-xs">(Optional)</span>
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
              disabled={loading}
            />
          </div>
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full text-base py-5 bg-black/40 text-white border border-white/30 hover:bg-black/60 hover:text-white font-semibold transition-colors disabled:opacity-50 mt-2 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="mr-2 animate-spin text-white" />
              Creating Account...
            </>
          ) : (
            "Register Account"
          )}
        </Button>
      </form>

      <p className="mt-5 text-sm text-white/70">
        Already have an account?{" "}
        <Button
          type="button"
          variant="link"
          onClick={() => (setActive ? setActive("login") : navigate("/login"))}
          className="p-0 h-auto text-sm font-semibold text-white hover:underline ml-1 cursor-pointer"
        >
          Sign in
        </Button>
      </p>
    </div>
  );
};

export default Register;
