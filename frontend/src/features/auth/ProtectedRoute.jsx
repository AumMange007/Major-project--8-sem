import { Navigate, Outlet, useLocation } from 'react-router-dom';
import FullPageLoader from '../../components/ui/FullPageLoader.jsx';
import { useAuth } from '../../context/AuthContext.js';
import SessionError from './SessionError.jsx';

/**
 * Guards a group of routes.
 *   <ProtectedRoute />                                  any signed-in user
 *   <ProtectedRoute role="admin" redirectTo="/admin/login" />   admins only
 * NOTE: this only hides pages. Real security is enforced by the API (protect/authorize).
 */
export default function ProtectedRoute({ role, redirectTo = '/login' }) {
  const { status, user, checkSession } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <FullPageLoader label="Checking your session" />;
  if (status === 'error') return <SessionError onRetry={checkSession} />;
  if (!user) return <Navigate to={redirectTo} replace state={{ from: location }} />;
  if (role && user.role !== role) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
}
