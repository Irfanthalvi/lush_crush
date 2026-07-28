import { useState, useEffect, Suspense, lazy } from "react";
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

  // If user is already authenticated but needs OTP verification
  useEffect(() => {
    if (user && !isOtpVerified()) {
      setActive("otp");
    }
  }, [user]);

  const handleSetActive = (form) => {
    setActive(form);
  };

  // While Firebase is resolving auth state, show full-screen loader
  if (loading) {
    return (
      <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-[#020617] text-white gap-4">
        <Loader className="w-8 h-8 animate-spin text-cyan-400" />
        <p className="text-sm text-slate-300 font-medium animate-pulse">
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
    <div className="flex w-screen h-screen overflow-hidden relative">

      {/* Left Side: Visual Branding Overlay Column (Restored original visual card container) */}
      <div className="hidden md:block w-1/2 h-full relative border-white/20 overflow-hidden">
        {/* Real-time GSAP & Three.js 3D Earth Space Background */}
        <Suspense fallback={<div className="absolute inset-0 bg-[#020617] -z-25" />}>
          <EarthScene />
        </Suspense>
        <div className="absolute inset-0 bg-black/45 backdrop-blur-xs -z-25" />
      </div>

      {/* Right Side: Form Container Column (Restored original form card container) */}
      <div className="w-full md:w-1/2 h-full overflow-hidden relative">
        <img
          src="/images/right-image.jpg"
          alt="Right Background"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/45 backdrop-blur-xs -z-25" />
        <div className="w-full h-full relative z-10 overflow-y-auto">
          {active === "login" && <LoginForm setActive={handleSetActive} />}
          {active === "register" && <Register setActive={handleSetActive} />}
          {active === "otp" && <Otp setActive={handleSetActive} />}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
