import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  Home,
  BookOpen,
  ShieldCheck,
  LayoutDashboard,
  User,
  LogOut,
  LogIn,
  UserPlus,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import BrandLogo from './BrandLogo';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  // Escape ቁልፍ ሲጫን ወይም ስክሪኑ ወደ Tablet/PC ሲሰፋ ሜኑውን መዝጋት + Scroll Lock
  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 768px)');

    const handleMediaChange = (e) => {
      if (e.matches) setMenuOpen(false);
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };

    mediaQuery.addEventListener('change', handleMediaChange);

    if (menuOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      mediaQuery.removeEventListener('change', handleMediaChange);
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const handleLogout = () => {
    closeMenu();
    logout();
    navigate('/login');
  };

  const getDashboardPath = () => {
    if (!user) return '/';
    if (user.role === 'admin') return '/dashboard/admin';
    if (user.role === 'instructor') return '/dashboard/instructor';
    return '/dashboard/student';
  };

  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const desktopLinkClass = (path) =>
    `inline-flex items-center gap-1.5 text-sm font-semibold px-3 py-2 rounded-xl transition whitespace-nowrap ${
      isActive(path)
        ? 'bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-cyan-300'
        : 'text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-cyan-400 hover:bg-blue-50/70 dark:hover:bg-slate-800'
    }`;

  const mobileLinkClass = (path) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
      isActive(path)
        ? 'bg-white/20 text-white border border-amber-300/60 shadow-xs'
        : 'text-blue-50 hover:bg-white/15 hover:text-white'
    }`;

  return (
    <>
      <nav className="sticky top-0 z-40 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 transition-colors print:hidden">
        {/* Top Brand Gradient Accent Strip */}
        <div className="h-1 w-full bg-linear-to-r from-blue-600 via-cyan-500 to-amber-400" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
          {/* Left: Mobile Hamburger Toggle + Brand Logo + Desktop Primary Links */}
          <div className="flex items-center gap-2 sm:gap-3 lg:gap-5 min-w-0">
            {/* Smartphone Toggle Button (md እና በላይ ይደበቃል) */}
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl bg-linear-to-br from-blue-600 via-indigo-600 to-cyan-500 text-white shadow-sm hover:opacity-95 transition cursor-pointer shrink-0"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link to="/" onClick={closeMenu} className="hover:opacity-95 transition shrink-0">
              <BrandLogo size="md" />
            </Link>

            {/* Tablet & PC Main Nav Links */}
            <div className="hidden md:flex items-center gap-1 lg:gap-2">
              <Link to="/courses" className={desktopLinkClass('/courses')}>
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>Courses</span>
              </Link>

              <Link to="/verify" className={desktopLinkClass('/verify')}>
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Verify</span>
              </Link>
            </div>
          </div>

          {/* Right: Theme Toggle (Always Accessible) + Tablet/PC Auth Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-3 shrink-0">
            {/* Dark / Light Mode Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-amber-300 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 px-2.5 sm:px-3 py-2 rounded-xl transition cursor-pointer"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-4 h-4" />
                  <span className="hidden lg:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4" />
                  <span className="hidden lg:inline">Dark</span>
                </>
              )}
            </button>

            {/* Tablet & PC Auth Controls */}
            <div className="hidden md:flex items-center gap-1.5 lg:gap-2.5">
              {user ? (
                <>
                  <Link
                    to={getDashboardPath()}
                    title="Dashboard"
                    className={desktopLinkClass('/dashboard')}
                  >
                    <LayoutDashboard className="w-4 h-4 shrink-0" />
                    <span className="hidden lg:inline">Dashboard</span>
                  </Link>

                  <Link
                    to="/profile"
                    title={user.full_name}
                    className={desktopLinkClass('/profile')}
                  >
                    <User className="w-4 h-4 shrink-0" />
                    <span className="hidden xl:inline max-w-36 truncate">{user.full_name}</span>
                    <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300">
                      {user.role}
                    </span>
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    title="Logout"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/50 px-2.5 lg:px-3 py-2 rounded-xl transition cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span className="hidden lg:inline">Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-cyan-400 px-3 lg:px-4 py-2 rounded-xl transition whitespace-nowrap"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white px-3.5 lg:px-4 py-2 rounded-xl shadow-sm transition whitespace-nowrap"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* ==========================================
          SMARTPHONE LEFT-SIDE VERTICAL COLORED DRAWER
          ========================================== */}
      {/* Backdrop Overlay */}
      <div
        onClick={closeMenu}
        aria-hidden="true"
        className={`md:hidden fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs transition-opacity duration-300 print:hidden ${
          menuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Left Vertical Brand-Colored Sidebar Panel */}
      <aside
        aria-label="Mobile navigation menu"
        aria-hidden={!menuOpen}
        className={`md:hidden fixed inset-y-0 left-0 z-50 w-72 max-w-[82vw] flex flex-col justify-between bg-linear-to-b from-blue-700 via-indigo-700 to-cyan-700 dark:from-slate-950 dark:via-blue-950 dark:to-indigo-950 text-white shadow-2xl border-r border-cyan-400/25 transition-all duration-300 ease-out print:hidden ${
          menuOpen ? 'translate-x-0 visible' : '-translate-x-full invisible'
        }`}
      >
        {/* Top Gold-Cyan Accent Line */}
        <div className="h-1.5 w-full bg-linear-to-r from-amber-400 via-cyan-400 to-blue-400 shrink-0" />

        {/* Drawer Header + Scrollable Vertical Links */}
        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
          {/* Logo & Close Button */}
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/15">
            <Link to="/" onClick={closeMenu}>
              <BrandLogo size="sm" inverted />
            </Link>
            <button
              type="button"
              onClick={closeMenu}
              aria-label="Close navigation menu"
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Logged-in User Card */}
          {user && (
            <div className="bg-white/10 border border-white/15 rounded-2xl p-3.5 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-white truncate">{user.full_name}</p>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 shrink-0">
                  {user.role}
                </span>
              </div>
              <p className="text-xs text-blue-100/85 truncate">{user.email}</p>
            </div>
          )}

          {/* Vertical Navigation Links */}
          <div className="space-y-1.5">
            <p className="px-4 text-[11px] font-bold uppercase tracking-wider text-cyan-200/80 mb-2">
              Navigation
            </p>

            <Link to="/" onClick={closeMenu} className={mobileLinkClass('/')}>
              <Home className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Home</span>
            </Link>

            <Link to="/courses" onClick={closeMenu} className={mobileLinkClass('/courses')}>
              <BookOpen className="w-4 h-4 text-cyan-300 shrink-0" />
              <span>Browse Courses</span>
            </Link>

            <Link to="/verify" onClick={closeMenu} className={mobileLinkClass('/verify')}>
              <ShieldCheck className="w-4 h-4 text-amber-300 shrink-0" />
              <span>Verify Certificate</span>
            </Link>

            {user && (
              <>
                <div className="my-3 border-t border-white/15" />
                <p className="px-4 text-[11px] font-bold uppercase tracking-wider text-cyan-200/80 mb-2">
                  My Workspace
                </p>

                <Link
                  to={getDashboardPath()}
                  onClick={closeMenu}
                  className={mobileLinkClass('/dashboard')}
                >
                  <LayoutDashboard className="w-4 h-4 text-cyan-300 shrink-0" />
                  <span>Dashboard</span>
                </Link>

                <Link to="/profile" onClick={closeMenu} className={mobileLinkClass('/profile')}>
                  <User className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>My Profile</span>
                </Link>
              </>
            )}
          </div>
        </div>

        {/* Drawer Bottom Actions */}
        <div className="p-4 border-t border-white/15 bg-black/15 space-y-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-semibold text-white transition cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-amber-300" />
                <span>Switch to Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-cyan-200" />
                <span>Switch to Dark Mode</span>
              </>
            )}
          </button>

          {user ? (
            <button
              type="button"
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/90 hover:bg-rose-600 text-xs font-bold text-white shadow-sm transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/login"
                onClick={closeMenu}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 text-xs font-semibold text-white transition"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </Link>
              <Link
                to="/register"
                onClick={closeMenu}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-white dark:bg-white hover:bg-amber-50 text-xs font-bold text-blue-700 dark:text-blue-700 shadow-sm transition"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Join Free</span>
              </Link>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}