import { useEffect } from 'react';
import { LogOut, ShieldAlert, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function LogoutModal({ isOpen, onClose, onConfirm }) {
  const { user } = useAuth();

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const initials = (user?.full_name || 'AB')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-modal-title"
      className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden"
      >
        <div className="h-1.5 w-full bg-yellow-400" />

        <div className="p-6 sm:p-7 space-y-5">
          {/* Top Icon & Close */}
          <div className="flex items-start justify-between gap-3">
            <div className="w-12 h-12 rounded-2xl bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 text-blue-600 dark:text-yellow-400 flex items-center justify-center shrink-0">
              <LogOut className="w-6 h-6" />
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sign out confirmation"
              className="w-8 h-8 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Title & Description */}
          <div className="space-y-1.5">
            <h2
              id="logout-modal-title"
              className="text-xl font-extrabold text-slate-900 dark:text-white"
            >
              Sign out of AB Education?
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Are you sure you want to end your current session? Your lesson progress, sandbox
              code, and certificates remain safely saved.
            </p>
          </div>

          {/* Logged-In User Pill */}
          {user && (
            <div className="flex items-center gap-3 p-3 rounded-xl bg-blue-50/70 dark:bg-slate-800/80 border border-blue-100 dark:border-slate-700">
              {user.avatar_url ? (
                <img
                  src={user.avatar_url}
                  alt={user.full_name}
                  className="w-10 h-10 rounded-full object-cover border-2 border-blue-600 dark:border-yellow-400 shrink-0"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-blue-600 text-white font-bold text-sm flex items-center justify-center border-2 border-yellow-400 shrink-0">
                  {initials}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {user.full_name}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
              </div>
              <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-yellow-400 text-slate-950 shrink-0">
                {user.role}
              </span>
            </div>
          )}

          {/* Security Note */}
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <ShieldAlert className="w-4 h-4 text-blue-600 dark:text-yellow-400 shrink-0" />
            <span>You will need to sign in again to access your dashboard and lessons.</span>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-sm font-bold transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold transition cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-yellow-400" />
              Yes, Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}