import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LogOut,
  Search,
  ShieldCheck,
  PanelLeftOpen,
  X,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import LogoutModal from './LogoutModal';

export default function DashboardLayout({
  sections = [],
  activeTab,
  onTabChange,
  pageTitle,
  pageSubtitle,
  headerActions,
  showSearch = true,
  roleBadgeText,
  children,
}) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [logoutModalOpen, setLogoutModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [failedAvatarUrl, setFailedAvatarUrl] = useState(null);

  const initials = (user?.full_name || 'AB')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const roleLabel =
    user?.role === 'admin'
      ? 'Administrator'
      : user?.role === 'instructor'
        ? 'Instructor'
        : 'Student';

  const showAvatarImage = Boolean(user?.avatar_url && failedAvatarUrl !== user.avatar_url);

  const handleSelectTab = (tabId) => {
    setMobileSidebarOpen(false);
    if (onTabChange) {
      onTabChange(tabId);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const cleaned = searchQuery.trim();
    if (cleaned) {
      navigate(`/courses?search=${encodeURIComponent(cleaned)}`);
    } else {
      navigate('/courses');
    }
  };

  const handleConfirmLogout = () => {
    setLogoutModalOpen(false);
    logout();
    navigate('/login');
  };

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full justify-between bg-[#122652] dark:bg-slate-950 text-white select-none">
      {/* Top User Profile Card inside Muted Navy Sidebar */}
      <div className="p-5 space-y-5 overflow-y-auto no-scrollbar">
        {isMobile && (
          <div className="flex items-center justify-between pb-3 border-b border-white/10">
            <span className="text-xs font-extrabold uppercase tracking-wider text-yellow-400">
              Workspace Menu
            </span>
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              aria-label="Close sidebar"
              className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/15 text-white flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <div className="flex flex-col items-center text-center pt-2 pb-4 border-b border-white/10 space-y-2.5">
          <div className="relative">
            {showAvatarImage ? (
              <img
                src={user.avatar_url}
                alt={user.full_name}
                referrerPolicy="no-referrer"
                onError={() => setFailedAvatarUrl(user.avatar_url)}
                className="w-20 h-20 rounded-full object-cover border-2 border-yellow-400/90 shadow-md"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-[#1e3a8a] text-white font-extrabold text-2xl flex items-center justify-center border-2 border-yellow-400/90 shadow-md">
                {initials}
              </div>
            )}
            <span
              title="Active session"
              className="absolute bottom-0.5 right-0.5 w-3.5 h-3.5 rounded-full bg-yellow-400 border-2 border-[#122652]"
            />
          </div>

          <div className="space-y-0.5 max-w-full px-1">
            <h2 className="text-base font-extrabold text-white truncate">
              {user?.full_name || 'AB Education User'}
            </h2>
            <p className="text-xs font-semibold text-blue-200/85">{roleLabel}</p>
          </div>

          {roleBadgeText && (
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold px-3 py-1 rounded-full bg-white/10 border border-white/15 text-yellow-300">
              <ShieldCheck className="w-3.5 h-3.5" />
              {roleBadgeText}
            </span>
          )}
        </div>

        {/* Vertical Navigation Groups — Soft Muted Active State */}
        <nav aria-label="Dashboard sections" className="space-y-5">
          {sections.map((section, sIdx) => (
            <div key={section.title || sIdx} className="space-y-1.5">
              {section.title && (
                <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-blue-200/60">
                  {section.title}
                </p>
              )}

              <div className="space-y-1">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectTab(item.id)}
                      aria-current={isActive ? 'page' : undefined}
                      className={`w-full flex items-center justify-between gap-2.5 px-3.5 py-2.5 rounded-xl text-sm border transition cursor-pointer ${
                        isActive
                          ? 'bg-white/15 text-white font-bold border-white/15 border-l-2 border-l-yellow-400'
                          : 'text-blue-100/80 hover:bg-white/10 hover:text-white font-medium border-transparent'
                      }`}
                    >
                      <span className="flex items-center gap-3 min-w-0">
                        {Icon && (
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? 'text-yellow-300' : 'text-blue-200/75'
                            }`}
                          />
                        )}
                        <span className="truncate">{item.label}</span>
                      </span>

                      {item.badge !== undefined && item.badge !== null && (
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                            isActive
                              ? 'bg-yellow-400/20 text-yellow-300 border border-yellow-400/35'
                              : 'bg-white/10 text-blue-100/85'
                          }`}
                        >
                          {item.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </div>

      {/* Bottom Pinned Subtle Appearance Switch + Logout */}
      <div className="p-4 border-t border-white/10 bg-[#0d1c3f] dark:bg-slate-950 space-y-2 shrink-0">
        <button
          type="button"
          role="switch"
          aria-checked={theme === 'dark'}
          onClick={toggleTheme}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition cursor-pointer"
        >
          <span className="inline-flex items-center gap-2.5 text-xs font-semibold text-blue-100/90">
            {theme === 'dark' ? (
              <Moon className="w-3.5 h-3.5 text-yellow-400" />
            ) : (
              <Sun className="w-3.5 h-3.5 text-yellow-400" />
            )}
            <span>{theme === 'dark' ? 'Dark Mode' : 'Light Mode'}</span>
          </span>

          <span
            className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
              theme === 'dark'
                ? 'bg-yellow-400/25 border border-yellow-400/50'
                : 'bg-white/15 border border-white/20'
            }`}
          >
            <span
              className={`inline-block h-3.5 w-3.5 rounded-full transition-transform ${
                theme === 'dark' ? 'translate-x-4.5 bg-yellow-400' : 'translate-x-0.5 bg-white'
              }`}
            />
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setMobileSidebarOpen(false);
            setLogoutModalOpen(true);
          }}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-yellow-300 hover:bg-white/10 hover:text-yellow-200 transition cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-[calc(100vh-7rem)] flex flex-col lg:flex-row">
      {/* Desktop Sticky Left Vertical Sidebar */}
      <aside className="hidden lg:block w-64 xl:w-68 shrink-0 border-r border-blue-950/25 dark:border-slate-800">
        <div className="sticky top-27 h-[calc(100vh-6.75rem)] overflow-hidden">
          {renderSidebarContent(false)}
        </div>
      </aside>

      {/* Mobile / Tablet Slide-Over Sidebar Drawer */}
      <div
        onClick={() => setMobileSidebarOpen(false)}
        aria-hidden="true"
        className={`lg:hidden fixed inset-0 z-50 bg-slate-950/60 transition-opacity duration-300 ${
          mobileSidebarOpen
            ? 'opacity-100 pointer-events-auto'
            : 'opacity-0 pointer-events-none'
        }`}
      />
      <aside
        aria-label="Mobile workspace sidebar"
        aria-hidden={!mobileSidebarOpen}
        className={`lg:hidden fixed inset-y-0 left-0 z-50 w-72 max-w-[82vw] shadow-2xl transition-transform duration-300 ease-out ${
          mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {renderSidebarContent(true)}
      </aside>

      {/* Right Main Content Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Clean White Workspace Sub-Header */}
        <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 lg:px-8 py-4">
          <div className="max-w-7xl mx-auto space-y-4">
            {/* Top Utility Row: Mobile Sidebar Trigger + Search Bar */}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                className="lg:hidden inline-flex items-center gap-2 text-xs font-bold px-3.5 py-2 rounded-xl bg-[#e0e9f8] hover:bg-[#d2e0f6] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#122652] dark:text-yellow-300 border border-[#b8cdf0] dark:border-slate-700 transition cursor-pointer shrink-0"
              >
                <PanelLeftOpen className="w-4 h-4 text-[#1e40af] dark:text-yellow-400" />
                <span>Menu</span>
              </button>

              {showSearch && (
                <form onSubmit={handleSearchSubmit} className="flex-1 max-w-md">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search public courses & press Enter..."
                      aria-label="Search public courses"
                      className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#e7ebef]/70 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-500 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                    />
                  </div>
                </form>
              )}
            </div>

            {/* Page Heading & Right Action Controls */}
            {(pageTitle || headerActions) && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <div>
                  {pageTitle && (
                    <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                      {pageTitle}
                    </h1>
                  )}
                  {pageSubtitle && (
                    <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                      {pageSubtitle}
                    </p>
                  )}
                </div>

                {headerActions && (
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {headerActions}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Active Dashboard View Body */}
        <div className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <div className="max-w-7xl mx-auto space-y-6">{children}</div>
        </div>
      </div>

      {/* Sign Out Confirmation Modal */}
      <LogoutModal
        isOpen={logoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        onConfirm={handleConfirmLogout}
      />
    </div>
  );
}