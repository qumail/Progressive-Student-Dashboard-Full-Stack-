import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
} from 'react-router-dom';

import {
  AuthProvider,
  useAuth,
} from './context/AuthContext';

import { ProtectedRoute } from './components/common/ProtectedRoute';
import { LoadingSpinner } from './components/common/UI';

import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import CourseDetails from './pages/CourseDetails';
import MentorPlaceholder from './pages/MentorPlaceholder';
import Unauthorized from './pages/Unauthorized';

function RootRedirect() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingSpinner />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (user.role === 'mentor') {
    return <Navigate to="/mentor" replace />;
  }

  return <Navigate to="/dashboard" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* Root */}
          <Route
            path="/"
            element={<RootRedirect />}
          />

          {/* Public routes */}
          <Route
            path="/login"
            element={<Login />}
          />

          <Route
            path="/register"
            element={<Register />}
          />

          {/* Student dashboard */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute
                allowedRoles={['student']}
              >
                <Dashboard />
              </ProtectedRoute>
            }
          />

          {/* Course details - students only */}
          <Route
            path="/courses/:courseId"
            element={
              <ProtectedRoute
                allowedRoles={['student']}
              >
                <CourseDetails />
              </ProtectedRoute>
            }
          />

          {/* Mentor dashboard placeholder */}
          <Route
            path="/mentor"
            element={
              <ProtectedRoute
                allowedRoles={['mentor']}
              >
                <MentorPlaceholder />
              </ProtectedRoute>
            }
          />

          {/* Authenticated but unauthorized */}
          <Route
            path="/unauthorized"
            element={<Unauthorized />}
          />

          {/* Unknown route */}
          <Route
            path="*"
            element={<Navigate to="/" replace />}
          />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}