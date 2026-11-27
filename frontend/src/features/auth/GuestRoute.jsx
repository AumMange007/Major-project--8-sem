import { Navigate, Outlet, useLocation } from "react-router-dom";
import FullPageLoader from "../../components/ui/FullPageLoader.jsx";
import { useAuth } from "../../context/AuthContext.js";
import SessionError from "./SessionError.jsx";

/** Login/register pages: signed-in users go back where they came from (or their dashboard). */
export default function GuestRoute() {
  const { status, user, checkSession } = useAuth();
  const location = useLocation();

  if (status === "loading")
    return <FullPageLoader label="Checking your session" />;
  if (status === "error") return <SessionError onRetry={checkSession} />;
  if (user) {
    const from = location.state?.from;
    const fallback = user.role === "admin" ? "/admin" : "/";
    return <Navigate to={from?.pathname ? from : fallback} replace />;
  }
  return <Outlet />;
}
