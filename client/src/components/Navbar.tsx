import { Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/authStore';

export function Navbar() {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    navigate('/');
  }

  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur sticky top-0 z-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand-700 text-white font-bold">
            P
          </span>
          <span className="font-semibold text-slate-900">Purpose Discovery Platform</span>
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          {user ? (
            <>
              <Link to="/dashboard" className="text-slate-600 hover:text-brand-700">
                Dashboard
              </Link>
              {user.role === 'ADMIN' && (
                <Link to="/admin" className="text-slate-600 hover:text-brand-700">
                  Admin
                </Link>
              )}
              <span className="text-slate-400 hidden sm:inline">{user.email}</span>
              <button
                onClick={handleLogout}
                className="rounded-md border border-slate-300 px-3 py-1.5 text-slate-700 hover:bg-slate-50"
              >
                Log out
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="rounded-md bg-brand-700 px-4 py-2 text-white font-medium hover:bg-brand-800"
            >
              Log in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
