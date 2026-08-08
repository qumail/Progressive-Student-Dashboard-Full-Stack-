import { useAuth } from '../context/AuthContext';

export default function MentorPlaceholder() {
  const { user, logout } = useAuth();

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-100 text-blue-600">
          M
        </div>

        <h1 className="mt-5 text-2xl font-semibold text-gray-900">
          Mentor Dashboard
        </h1>

        <p className="mt-3 text-gray-600">
          Welcome, {user?.name}.
        </p>

        <p className="mt-2 text-sm leading-6 text-gray-500">
          Mentor authentication is enabled. The
          mentor-specific dashboard and analytics
          will be available in the next iteration.
        </p>

        <button
          type="button"
          onClick={logout}
          className="mt-6 rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-gray-800"
        >
          Logout
        </button>
      </div>
    </div>
  );
}