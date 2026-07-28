/**
 * ProtectedRoute — Guards private dashboard routes
 * Requirements:
 * 1. User must be authenticated with Firebase Auth
 * 2. User must have verified Admin OTP (sessionStorage.getItem("otpVerified") === "true")
 */
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { isOtpVerified } from "@/services/authService";
import { Loader } from "lucide-react";

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  // Full-screen loading while Firebase resolves auth state
  if (loading) {
    return (
      <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-background text-foreground gap-4">
        <Loader className="w-8 h-8 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground font-medium animate-pulse">
          Checking authentication...
        </p>
      </div>
    );
  }

  // Not authenticated with Firebase → redirect to /login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Authenticated but Admin OTP not verified → redirect to /verify-otp
  if (!isOtpVerified()) {
    return <Navigate to="/verify-otp" replace />;
  }

  // Both authenticated AND Admin OTP verified → allow access
  return children || <Outlet />;
};

export default ProtectedRoute;
