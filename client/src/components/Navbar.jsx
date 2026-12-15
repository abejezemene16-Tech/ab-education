import { useState, useEffect, useRef } from 'react';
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
  ChevronDown,
  Info,
  Users,
  Code2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import BrandLogo from './BrandLogo';
import CourseTrackBar from './CourseTrackBar';
import NotificationBell from './NotificationBell';
import LogoutModal from './LogoutModal';

const ABOUT_MENU_ITEMS = [
  {
    to: '/about',
    title: 'About AB Education',
    subtitle: 'Story, mission & vision',
    icon: Info,
  },
  {
    to: '/about/team',
    title: 'Team',
    subtitle: 'Instructors & engineering',
    icon: Users,
  },
  {
    to: '/about/methodology',
    title: 'Methodology',
    subtitle: 'Interactive code & checks',
    icon: Code2,
  },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const location = useLocation();
  const aboutDropdownRef = useRef(null);

  const [menuOpen, setMenuOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);

  const isDashboardPage = location.pathname.startsWith('/dashboard');
  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(min-width: 768px)');

    const handleMediaChange = (e) => {
      if (e.matches) setMenuOpen(false);
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setAboutOpen(false);
      }
    };

    mediaQuery.addEventListener('change', handleMediaChange);
    document.addEventListener('keydown', handleKeyDown);

    if (menuOpen) {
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

  // Close About dropdown on outside click
  useEffect(() => {
    if (!aboutOpen) return;
    const handleOutsideClick = (e) => {
      if (aboutDropdownRef.current && !aboutDropdownRef.current.contains(e.target)) {
        setAboutOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [aboutOpen]);

  const requestLogout = () => {
    closeMenu();
    setAboutOpen(false);
    setLogoutModalOpen(true);
  };

  const confirmLogout = () => {
    setLogoutModalOpen(false);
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
        ? 'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-yellow-300 border border-blue-200 dark:border-blue-800'
        : 'text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-yellow-300 hover:bg-blue-50/70 dark:hover:bg-slate-800'
    }`;

  const mobileLinkClass = (path) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition ${
      isActive(path)
        ? 'bg-blue-800 text-white border border-yellow-400'
        : 'text-blue-50 hover:bg-blue-600 hover:text-white'
    }`;

  return (
    <>
      {/* Clean Flat White Header + Yellow Brand Strip */}
      <nav className="sticky top-0 z-40 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 shadow-xs transition-colors print:hidden">
        <div className="h-1 w-full bg-yellow-400" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2">
          {/* Left: Mobile Toggle + Brand Logo + Tablet/PC Nav Links */}
          <div className="flex items-center gap-2 sm:gap-3 lg:gap-5 min-w-0">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl bg-blue-600 hover:bg-blue-700 text-white transition cursor-pointer shrink-0"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link to="/" onClick={closeMenu} className="hover:opacity-95 transition shrink-0">
              <BrandLogo size="md" />
            </Link>

            <div className="hidden md:flex items-center gap-1 lg:gap-1.5">
              <Link to="/courses" className={desktopLinkClass('/courses')}>
                <BookOpen className="w-4 h-4 shrink-0" />
                <span>Courses</span>
              </Link>

              <Link to="/verify" className={desktopLinkClass('/verify')}>
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Verify</span>
              </Link>

              {/* About Dropdown */}
              <div ref={aboutDropdownRef} className="relative">
                <button
                  type="button"
                  onClick={() => setAboutOpen((prev) => !prev)}
                  aria-expanded={aboutOpen}
                  aria-haspopup="true"
                  className={`inline-flex items-center gap-1.5 text-sm font-semibold px-3 py-2 rounded-xl transition whitespace-nowrap cursor-pointer ${
                    isActive('/about') || aboutOpen
                      ? 'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-yellow-300 border border-blue-200 dark:border-blue-800'
                      : 'text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-yellow-300 hover:bg-blue-50/70 dark:hover:bg-slate-800'
                  }`}
                >
                  <span>About</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      aboutOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {aboutOpen && (
                  <div className="absolute left-0 mt-2 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-2 z-50">
                    {ABOUT_MENU_ITEMS.map((item) => {
                      const Icon = item.icon;
                      const active = location.pathname === item.to;
                      return (
                        <Link
                          key={item.to}
                          to={item.to}
                          onClick={() => setAboutOpen(false)}
                          className={`flex items-start gap-3 p-3 rounded-xl transition ${
                            active
                              ? 'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-yellow-300'
                              : 'hover:bg-blue-50/70 dark:hover:bg-slate-800 text-slate-900 dark:text-white'
                          }`}
                        >
                          <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-slate-800 border border-blue-100 dark:border-slate-700 text-blue-600 dark:text-yellow-400 flex items-center justify-center shrink-0 mt-0.5">
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <p className="text-sm font-bold leading-snug">{item.title}</p>
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                              {item.subtitle}
                            </p>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right: Notification Bell + Theme Toggle (moved to Left Sidebar on Desktop Dashboards) + Auth Actions */}
          <div className="flex items-center gap-1.5 sm:gap-2 lg:gap-2.5 shrink-0">
            {user && <NotificationBell />}

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className={`${
                isDashboardPage ? 'lg:hidden' : ''
              } inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-yellow-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-slate-800 px-2.5 sm:px-3 py-2 rounded-xl transition cursor-pointer`}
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

            <div className="hidden md:flex items-center gap-1.5 lg:gap-2">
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
                    <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-yellow-400 text-slate-950">
                      {user.role}
                    </span>
                  </Link>

                  <button
                    type="button"
                    onClick={requestLogout}
                    title="Logout"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-yellow-300 hover:bg-blue-50 dark:hover:bg-slate-800 px-2.5 lg:px-3 py-2 rounded-xl transition cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    <span className="hidden lg:inline">Logout</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-yellow-300 hover:bg-blue-50 dark:hover:bg-slate-800 px-3 lg:px-4 py-2 rounded-xl transition whitespace-nowrap"
                  >
                    Login
                  </Link>
                  <Link
                    to="/register"
                    className="text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white px-3.5 lg:px-4 py-2 rounded-xl transition whitespace-nowrap"
                  >
                    Get Started
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>

        {/* W3Schools-Style Horizontal Scrollable Course Links Bar */}
        <CourseTrackBar />
      </nav>

      {/* ==========================================
          SMARTPHONE LEFT-SIDE FLAT BLUE DRAWER
          ========================================== */}
      <div
        onClick={closeMenu}
        aria-hidden="true"
        className={`md:hidden fixed inset-0 z-50 bg-slate-950/60 transition-opacity duration-300 print:hidden ${
          menuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      <aside
        aria-label="Mobile navigation menu"
        aria-hidden={!menuOpen}
        className={`md:hidden fixed inset-y-0 left-0 z-50 w-72 max-w-[82vw] flex flex-col justify-between bg-blue-700 dark:bg-slate-950 text-white shadow-2xl border-r border-blue-800 dark:border-slate-800 transition-all duration-300 ease-out print:hidden ${
          menuOpen ? 'translate-x-0 visible' : '-translate-x-full invisible'
        }`}
      >
        <div className="h-1.5 w-full bg-yellow-400 shrink-0" />

        <div className="flex-1 overflow-y-auto px-4 py-5 space-y-6">
          <div className="flex items-center justify-between gap-2 pb-4 border-b border-blue-600 dark:border-slate-800">
            <Link to="/" onClick={closeMenu}>
              <BrandLogo size="sm" inverted />
            </Link>
            <button
              type="button"
              onClick={closeMenu}
              aria-label="Close navigation menu"
              className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-blue-800 hover:bg-blue-900 dark:bg-slate-800 text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {user && (
            <div className="bg-blue-800 dark:bg-slate-900 border border-blue-600 dark:border-slate-800 rounded-2xl p-3.5 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-bold text-white truncate">{user.full_name}</p>
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-yellow-400 text-slate-950 shrink-0">
                  {user.role}
                </span>
              </div>
              <p className="text-xs text-blue-100 truncate">{user.email}</p>
            </div>
          )}

          <div className="space-y-1.5">
            <p className="px-4 text-[11px] font-bold uppercase tracking-wider text-yellow-300 mb-2">
              Navigation
            </p>

            <Link to="/" onClick={closeMenu} className={mobileLinkClass('/')}>
              <Home className="w-4 h-4 text-yellow-400 shrink-0" />
              <span>Home</span>
            </Link>

            <Link to="/courses" onClick={closeMenu} className={mobileLinkClass('/courses')}>
              <BookOpen className="w-4 h-4 text-yellow-400 shrink-0" />
              <span>Browse Courses</span>
            </Link>

            <Link to="/verify" onClick={closeMenu} className={mobileLinkClass('/verify')}>
              <ShieldCheck className="w-4 h-4 text-yellow-400 shrink-0" />
              <span>Verify Certificate</span>
            </Link>

            <div className="my-3 border-t border-blue-600 dark:border-slate-800" />
            <p className="px-4 text-[11px] font-bold uppercase tracking-wider text-yellow-300 mb-2">
              About
            </p>

            {ABOUT_MENU_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={closeMenu}
                  className={mobileLinkClass(item.to)}
                >
                  <Icon className="w-4 h-4 text-yellow-400 shrink-0" />
                  <span>{item.title}</span>
                </Link>
              );
            })}

            {user && (
              <>
                <div className="my-3 border-t border-blue-600 dark:border-slate-800" />
                <p className="px-4 text-[11px] font-bold uppercase tracking-wider text-yellow-300 mb-2">
                  My Workspace
                </p>

                <Link
                  to={getDashboardPath()}
                  onClick={closeMenu}
                  className={mobileLinkClass('/dashboard')}
                >
                  <LayoutDashboard className="w-4 h-4 text-yellow-400 shrink-0" />
                  <span>Dashboard</span>
                </Link>

                <Link to="/profile" onClick={closeMenu} className={mobileLinkClass('/profile')}>
                  <User className="w-4 h-4 text-yellow-400 shrink-0" />
                  <span>My Profile</span>
                </Link>
              </>
            )}
          </div>
        </div>

        <div className="p-4 border-t border-blue-600 dark:border-slate-800 bg-blue-800 dark:bg-slate-900 space-y-2.5 shrink-0">
          <button
            type="button"
            onClick={toggleTheme}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-600 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold text-white transition cursor-pointer"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-4 h-4 text-yellow-400" />
                <span>Switch to Light Mode</span>
              </>
            ) : (
              <>
                <Moon className="w-4 h-4 text-yellow-400" />
                <span>Switch to Dark Mode</span>
              </>
            )}
          </button>

          {user ? (
            <button
              type="button"
              onClick={requestLogout}
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-yellow-50 text-xs font-bold text-blue-700 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Logout</span>
            </button>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Link
                to="/login"
                onClick={closeMenu}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-600 border border-white/25 text-xs font-semibold text-white transition"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Login</span>
              </Link>
              <Link
                to="/register"
                onClick={closeMenu}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-xs font-bold text-slate-950 transition"
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Join Free</span>
              </Link>
            </div>
          )}
        </div>
      </aside>

      {/* Sign Out Confirmation Modal */}
      <LogoutModal
        isOpen={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        onConfirm={confirmLogout}
      />
    </>
  );
}