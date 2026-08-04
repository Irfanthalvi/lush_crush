import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import toast from "react-hot-toast";
import { loginUserWithEmailPassword } from "@/services/authService";

const LoginForm = ({ setActive }) => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    document.title = "Sign In — POS System";
  }, []);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (loading) return;

    if (!email.trim() || !email.includes("@")) {
      toast.error("Please enter a valid Email address.");
      return;
    }

    if (!password) {
      toast.error("Please enter your password.");
      return;
    }

    setLoading(true);
    try {
      await loginUserWithEmailPassword(email, password);
      toast.success("Login credentials verified! Please enter OTP.");

      // Redirect to OTP verification view or /verify-otp route
      if (setActive) {
        setActive("otp");
      } else {
        navigate("/verify-otp");
      }
    } catch (error) {
      console.error("Login error:", error);
      const code = error?.code || "";

      if (code === "auth/invalid-credential" || code === "auth/user-not-found" || code === "auth/wrong-password") {
        toast.error("Invalid email or password.");
      } else if (code === "auth/too-many-requests") {
        toast.error("Too many failed attempts. Try again later.");
      } else if (code === "auth/network-request-failed") {
        toast.error("Network error. Check your internet connection.");
      } else {
        toast.error(error.message || "Failed to sign in.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full h-full flex flex-col justify-center items-center px-4 py-10 bg-transparent text-foreground">
      <img
        src="https://tailwindcss.com/plus-assets/img/logos/mark.svg"
        alt="Logo"
        className="h-12 mb-6 dark:invert"
      />
      <h2 className="text-3xl font-bold mb-2 text-center text-foreground">Sign in to your account</h2>
      <p className="text-muted-foreground text-sm mb-8 text-center max-w-sm">
        Enter your email and password to access the POS system
      </p>

      <form onSubmit={handleLoginSubmit} className="w-full max-w-md space-y-4">
        {/* Email Address */}
        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-foreground text-sm font-medium">
            Email Address
          </Label>
          <div className="relative">
            <Mail size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="email"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="pl-10 bg-card text-card-foreground border-border placeholder:text-muted-foreground focus:ring-ring h-11"
              disabled={loading}
              required
            />
          </div>
        </div>

        {/* Password */}
        <div className="space-y-1.5">
          <div className="flex justify-between items-center">
            <Label htmlFor="password" className="text-foreground text-sm font-medium">
              Password
            </Label>
            {setActive && (
              <Button
                variant="link"
                type="button"
                onClick={() => setActive("forget")}
                className="text-xs p-0 h-auto text-muted-foreground hover:text-foreground hover:underline"
              >
                Forgot password?
              </Button>
            )}
          </div>
          <div className="relative">
            <Lock size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="pl-10 pr-10 bg-card text-card-foreground border-border placeholder:text-muted-foreground focus:ring-ring h-11"
              disabled={loading}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              tabIndex={-1}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full text-base py-6 bg-primary text-primary-foreground hover:bg-primary/90 font-semibold transition-colors disabled:opacity-50 mt-2 cursor-pointer shadow-sm"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="mr-2 animate-spin text-primary-foreground" />
              Signing in...
            </>
          ) : (
            "Sign In"
          )}
        </Button>
      </form>

      <p className="mt-8 text-sm text-muted-foreground">
        Not a member?{" "}
        <Button
          variant="link"
          type="button"
          onClick={() => (setActive ? setActive("register") : navigate("/register"))}
          className="text-sm font-semibold p-0 h-auto text-primary hover:underline ml-1 cursor-pointer"
        >
          Register now
        </Button>
      </p>
    </div>
  );
};

export default LoginForm;
