import { Link, useNavigate } from 'react-router-dom';
import { LogOut, User, LayoutDashboard, BookOpen, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getDashboardPath = () => {
    if (!user) return '/';
    if (user.role === 'admin') return '/dashboard/admin';
    if (user.role === 'instructor') return '/dashboard/instructor';
    return '/dashboard/student';
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-slate-200 print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo & Main Links */}
        <div className="flex items-center gap-4 sm:gap-6">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-extrabold flex items-center justify-center shadow-sm">
              AB
            </div>
            <span className="text-xl font-bold tracking-tight text-slate-900">
              <span className="text-blue-600">AB</span> Education
            </span>
          </Link>

          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-blue-600 px-3 py-2 rounded-xl hover:bg-slate-100 transition"
          >
            <BookOpen className="w-4 h-4" />
            <span>Courses</span>
          </Link>

          <Link
            to="/verify"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 hover:text-blue-600 px-3 py-2 rounded-xl hover:bg-slate-100 transition"
          >
            <ShieldCheck className="w-4 h-4" />
            <span className="hidden sm:inline">Verify</span>
          </Link>
        </div>

        {/* Navigation Actions */}
        <div className="flex items-center gap-3">
          {user ? (
            <>
              <Link
                to={getDashboardPath()}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:text-blue-600 px-3 py-2 rounded-xl hover:bg-slate-100 transition"
              >
                <LayoutDashboard className="w-4 h-4" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>

              <Link
                to="/profile"
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 hover:text-blue-600 px-3 py-2 rounded-xl hover:bg-slate-100 transition"
              >
                <User className="w-4 h-4" />
                <span className="hidden md:inline">{user.full_name}</span>
                <span className="text-xs font-semibold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                  {user.role}
                </span>
              </Link>

              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 hover:bg-red-50 px-3 py-2 rounded-xl transition cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-semibold text-slate-700 hover:text-blue-600 px-4 py-2 rounded-xl transition"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-xl shadow-sm transition"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}