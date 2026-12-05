import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../../hooks/useAuth";

function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth();

  const location = useLocation();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#030513]">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-violet-500 rounded-full animate-spin mx-auto mb-4" />

          <p className="text-indigo-200/70 text-sm">
            Preparing your workspace...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
