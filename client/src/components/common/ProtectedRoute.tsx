import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LoadingSpinner } from '../common/UI';

type UserRole = 'student' | 'mentor';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  // Not authenticated
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // User is authenticated but doesn't have access
  if (
    allowedRoles &&
    !allowedRoles.includes(user.role)
  ) {
    if (user.role === 'mentor') {
      return <Navigate to="/mentor" replace />;
    }

    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}