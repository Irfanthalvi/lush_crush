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

      {/* Left Side: 3D Earth Space Background */}
      <div className="hidden md:block w-1/2 h-full relative border-white/20 overflow-hidden">
        <Suspense fallback={<div className="absolute inset-0 bg-[#020617] -z-25" />}>
          <EarthScene />
        </Suspense>
        <div className="absolute inset-0 bg-black/45 backdrop-blur-xs -z-25" />
      </div>

      {/* Right Side: Login Form Panel */}
      <div className="w-full md:w-1/2 min-h-screen relative overflow-y-auto bg-[#050816]">

        {/* Dark space gradient background */}
        <div className="absolute inset-0 bg-gradient-to-l from-[#020617] via-[#0B1220] to-[#111827]" />

        {/* Cyan radial glow */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_40%,rgba(34,211,238,0.12),transparent_35%)]" />

        <div className="relative z-10 min-h-screen flex items-center justify-center px-6 py-10">

          <div className="w-full max-w-sm">

            <div className="mb-8">
              <h1 className="text-4xl sm:text-5xl font-bold text-white tracking-tight">
                Lush Crush
              </h1>

              <p className="mt-3 text-lg text-slate-400">
                POS System
              </p>

              <div className="h-[1px] w-20 bg-cyan-400 mt-2" />
            </div>

            <div className="text-white">
              {active === "login" && <LoginForm setActive={handleSetActive} />}
              {active === "register" && <Register setActive={handleSetActive} />}
              {active === "otp" && <Otp setActive={handleSetActive} />}
            </div>

            <p className="mt-8 text-xs text-slate-500">
              Secure access • Lush Crush POS
            </p>

          </div>

        </div>

      </div>
    </div>
  );
};

export default LoginPage;
