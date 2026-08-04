import { useState, useEffect, Suspense, lazy, useCallback } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { isOtpVerified } from "@/services/authService";
import { Loader } from "lucide-react";
import LoginForm from "./Login";
import Register from "./Register";
import Otp from "./Otp";

// Lazy load realistic 3D Earth Scene background
const EarthScene = lazy(() => import("@/components/Earth/EarthScene"));

const LoginPage = ({ activeForm = "login" }) => {
  const [active, setActive] = useState(activeForm);
  const { user, loading } = useAuth();

  // Sync activeForm prop when changed
  useEffect(() => {
    setActive(activeForm);
  }, [activeForm]);

  // If user is already authenticated but needs OTP verification
  useEffect(() => {
    if (user && !isOtpVerified()) {
      setActive("otp");
    }
  }, [user]);

  const handleSetActive = useCallback((form) => {
    setActive(form);
  }, []);

  // While Firebase is resolving auth state, show full-screen loader
  if (loading) {
    return (
      <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background text-foreground gap-4">
        <Loader className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground font-medium animate-pulse">
          Loading authentication...
        </p>
      </div>
    );
  }

  // If both user authenticated AND Admin OTP verified → redirect to dashboard
  if (user && isOtpVerified()) {
    return <Navigate to="/creamy-range-popsicles" replace />;
  }

  return (
    <div className="flex w-screen h-screen overflow-hidden relative bg-background text-foreground">

      {/* Left Side: Visual Branding Overlay Column */}
      <div className="hidden md:block w-1/2 h-full relative border-r border-border overflow-hidden">
        {/* Real-time GSAP & Three.js 3D Earth Space Background */}
        <Suspense fallback={<div className="absolute inset-0 bg-background -z-25" />}>
          <EarthScene />
        </Suspense>
        <div className="absolute inset-0 bg-background/50 backdrop-blur-xs -z-25" />
      </div>

      <div className="w-full md:w-1/2 min-h-screen relative overflow-y-auto bg-background">

        <div className="relative z-10 min-h-screen flex items-center justify-center px-6 py-10">

          <div className="w-full max-w-sm">

            <div className="mb-8">
              <h1 className="text-4xl sm:text-5xl font-bold text-foreground tracking-tight">
                Lush Crush
              </h1>

              <p className="mt-3 text-lg text-muted-foreground">
                POS System
              </p>

              <div className="h-[2px] w-20 bg-primary mt-2" />
            </div>

            <div className="text-foreground">
              {active === "login" && <LoginForm setActive={handleSetActive} />}
              {active === "register" && <Register setActive={handleSetActive} />}
              {active === "otp" && <Otp setActive={handleSetActive} />}
            </div>

            <p className="mt-8 text-xs text-muted-foreground">
              Secure access • Lush Crush POS
            </p>

          </div>

        </div>

      </div>
    </div>
  );
};

export default LoginPage;
