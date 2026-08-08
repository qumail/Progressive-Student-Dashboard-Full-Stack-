import { useAuth } from '../../context/AuthContext';
import { Button } from '../common/UI';

export function Header() {
  const { user, logout } = useAuth();

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Student Dashboard</h1>
          {user && <p className="text-sm text-gray-500">Welcome, {user.name}</p>}
        </div>
        <Button variant="outline" onClick={logout}>
          Logout
        </Button>
      </div>
    </header>
  );
}
