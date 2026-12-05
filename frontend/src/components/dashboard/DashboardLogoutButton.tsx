import { useContext } from "react";
import { useNavigate } from "react-router-dom";
import { LogOut, LoaderCircle } from "lucide-react";
import { useState } from "react";

import { AuthContext } from "../../contexts/aAuthContext";

function DashboardLogoutButton() {
  const auth = useContext(AuthContext);
  const navigate = useNavigate();

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  if (!auth) {
    throw new Error("DashboardLogoutButton must be used inside AuthProvider.");
  }

  const handleLogout = () => {
    setIsLoggingOut(true);

    auth.logoutUser();

    navigate("/login", { replace: true });
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isLoggingOut}
      className="group flex items-center justify-center gap-2 rounded-xl border border-red-400/20 bg-red-500/10 px-5 py-3 text-sm font-medium text-red-300 shadow-lg shadow-red-950/10 backdrop-blur-xl transition duration-300 hover:border-red-400/40 hover:bg-red-500/20 hover:text-red-200 disabled:cursor-not-allowed disabled:opacity-50"
    >
      {isLoggingOut ? (
        <LoaderCircle size={17} className="animate-spin" />
      ) : (
        <LogOut
          size={17}
          className="transition-transform duration-300 group-hover:translate-x-0.5"
        />
      )}

      {isLoggingOut ? "Logging out..." : "Logout"}
    </button>
  );
}

export default DashboardLogoutButton;
