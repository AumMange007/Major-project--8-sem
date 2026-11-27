import { Navigate } from 'react-router-dom';
import FullPageLoader from '../components/ui/FullPageLoader.jsx';
import { useAuth } from '../context/AuthContext.js';
import LoginForm from '../features/auth/LoginForm.jsx';

export default function AdminLoginPage() {
  const { user, status } = useAuth();
  if (status === 'loading') return <FullPageLoader label="Checking your session" />;
  if (user?.role === 'admin') return <Navigate to="/admin" replace />;
  return <LoginForm mode="admin" />;
}
