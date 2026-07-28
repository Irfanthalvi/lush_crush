/**
 * ProtectedRoute — Guards dashboard routes
 * - loading → full-screen spinner (no flash)
 * - !user → redirect to /login
 * - user → render children/outlet
 */
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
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

  // Not authenticated → redirect to login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Authenticated → render content
  return children || <Outlet />;
};

export default ProtectedRoute;
