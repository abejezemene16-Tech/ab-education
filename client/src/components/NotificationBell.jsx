import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Check,
  RefreshCw,
  BookOpen,
  Award,
  ShieldCheck,
  Users,
  ClipboardList,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

function formatRelativeTime(dateInput) {
  if (!dateInput) return 'Just now';
  const diffMs = Date.now() - new Date(dateInput).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  return new Date(dateInput).toLocaleDateString();
}

function getCategoryIcon(category) {
  switch (category) {
    case 'Certificate':
      return Award;
    case 'Moderation':
      return ShieldCheck;
    case 'Users':
    case 'Enrollment':
      return Users;
    case 'Quiz':
    case 'Exams':
      return ClipboardList;
    case 'Course':
    case 'Courses':
      return BookOpen;
    default:
      return Sparkles;
  }
}

export default function NotificationBell() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const containerRef = useRef(null);
  const refreshTimerRef = useRef(null);

  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(false);
  const [justRefreshed, setJustRefreshed] = useState(false);
  const [readIds, setReadIds] = useState(() => {
    if (!user?.id) return [];
    try {
      const saved = window.localStorage.getItem(`ab_edu_read_notifs_${user.id}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const persistReadIds = (nextIds) => {
    setReadIds(nextIds);
    const currentUserId = user?.id;
    if (!currentUserId) return;
    try {
      window.localStorage.setItem(
        `ab_edu_read_notifs_${currentUserId}`,
        JSON.stringify(nextIds.slice(-100))
      );
    } catch {
      // ignore storage errors
    }
  };

  const fetchNotifications = async (showFeedback = false) => {
    if (!user || loading) return;
    setLoading(true);
    if (showFeedback) setJustRefreshed(false);
    const startedAt = Date.now();

    try {
      const res = await api.get('/notifications', {
        params: { _t: Date.now() },
      });
      if (showFeedback) {
        const elapsed = Date.now() - startedAt;
        if (elapsed < 400) {
          await new Promise((resolve) => window.setTimeout(resolve, 400 - elapsed));
        }
      }
      setNotifications(res.data.notifications || []);
      if (showFeedback) {
        setJustRefreshed(true);
        if (refreshTimerRef.current) window.clearTimeout(refreshTimerRef.current);
        refreshTimerRef.current = window.setTimeout(() => setJustRefreshed(false), 1800);
      }
    } catch {
      // keep existing notifications on transient network error
    } finally {
      setLoading(false);
    }
  };

  // Initial load without synchronous setState inside useEffect
  useEffect(() => {
    if (!user) return;
    let isMounted = true;

    const loadInitialNotifications = async () => {
      try {
        const res = await api.get('/notifications', {
          params: { _t: Date.now() },
        });
        if (isMounted) {
          setNotifications(res.data.notifications || []);
        }
      } catch {
        // keep existing notifications on transient network error
      }
    };

    loadInitialNotifications();

    return () => {
      isMounted = false;
      if (refreshTimerRef.current) {
        window.clearTimeout(refreshTimerRef.current);
      }
    };
  }, [user]);

  // Close on outside click or Escape
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  if (!user) return null;

  const unreadCount = notifications.filter((n) => !readIds.includes(n.id)).length;

  const handleToggleOpen = () => {
    const nextOpen = !open;
    setOpen(nextOpen);
    if (nextOpen) {
      fetchNotifications(false);
    }
  };

  const handleManualRefresh = (e) => {
    e.stopPropagation();
    fetchNotifications(true);
  };

  const handleMarkAllRead = () => {
    const allIds = [...new Set([...readIds, ...notifications.map((n) => n.id)])];
    persistReadIds(allIds);
  };

  const handleItemClick = (item) => {
    if (!readIds.includes(item.id)) {
      persistReadIds([...readIds, item.id]);
    }
    setOpen(false);
    if (item.link) {
      navigate(item.link);
    }
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={handleToggleOpen}
        aria-label="Notifications"
        aria-expanded={open}
        title="Notifications"
        className="relative inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-yellow-400 transition cursor-pointer"
      >
        <Bell className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-4.5 h-4.5 px-1 rounded-full bg-yellow-400 text-slate-950 text-[10px] font-extrabold flex items-center justify-center border-2 border-white dark:border-slate-950">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed sm:absolute left-3 right-3 sm:left-auto sm:right-0 top-16 sm:top-full sm:mt-2 w-auto sm:w-96 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden z-50">
          <div className="h-1 w-full bg-yellow-400" />

          {/* Header */}
          <div className="px-4 py-3 bg-blue-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                Notifications
              </span>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-blue-600 text-white">
                {user.role}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleManualRefresh}
                disabled={loading}
                title="Refresh notifications"
                aria-label="Refresh notifications"
                className={`inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] font-bold transition cursor-pointer ${
                  justRefreshed
                    ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 hover:text-blue-600 dark:hover:text-yellow-400'
                }`}
              >
                {justRefreshed ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Updated</span>
                  </>
                ) : (
                  <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-blue-600 dark:text-yellow-400' : ''}`} />
                )}
              </button>

              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-yellow-400 hover:underline px-1.5 py-1 cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark read
                </button>
              )}
            </div>
          </div>

          {/* Notification Items List */}
          <div className="max-h-88 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No notifications yet.
              </div>
            ) : (
              notifications.map((item) => {
                const isUnread = !readIds.includes(item.id);
                const Icon = getCategoryIcon(item.category);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleItemClick(item)}
                    className={`w-full text-left px-4 py-3.5 flex items-start gap-3 transition cursor-pointer ${
                      isUnread
                        ? 'bg-blue-50/60 dark:bg-blue-950/40 hover:bg-blue-100/70 dark:hover:bg-slate-800'
                        : 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                        isUnread
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </div>

                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                          {item.title}
                        </p>
                        {isUnread && (
                          <span className="w-2 h-2 rounded-full bg-yellow-400 shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-snug">
                        {item.message}
                      </p>
                      <div className="flex items-center justify-between pt-1 text-[10px] font-semibold text-slate-400">
                        <span>{item.category}</span>
                        <span>{formatRelativeTime(item.created_at)}</span>
                      </div>
                    </div>

                    <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 shrink-0 mt-1" />
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}