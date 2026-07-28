import { useState, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { isOtpVerified } from "@/services/authService";
import { Loader } from "lucide-react";
import LoginForm from "./Login";
import Register from "./Register";
import Otp from "./Otp";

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
    <div className="flex w-screen h-screen overflow-hidden">
      {/* Left Side: Visual Branding Overlay */}
      <div className="hidden md:block w-1/2 h-full relative">
        <img
          src="/images/right-image.jpg"
          alt="Visual"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center z-1">
          <img
            src="https://tailwindcss.com/plus-assets/img/logos/mark.svg"
            alt="Logo"
            className="h-12 mb-2 invert"
          />
          <p className="text-6xl font-bold text-white mb-4">Lush Crush</p>
          <p className="text-4xl font-bold text-white">POS System</p>
        </div>

        <div className="absolute inset-0 bg-black/30" />
      </div>

      {/* Right Side: Form Container */}
      <div className="w-full md:w-1/2 h-full overflow-hidden relative">
        <img
          src="/images/right-image.jpg"
          alt="Right Background"
          className="absolute inset-0 w-full h-full object-cover -z-10"
        />
        <div className="absolute inset-0 bg-black/30" />
        <div className="w-full h-full relative z-10">
          {active === "login" && <LoginForm setActive={handleSetActive} />}
          {active === "register" && <Register setActive={handleSetActive} />}
          {active === "otp" && <Otp setActive={handleSetActive} />}
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
