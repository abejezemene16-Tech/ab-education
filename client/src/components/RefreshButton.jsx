import { RefreshCw, Check } from 'lucide-react';

export default function RefreshButton({
  onClick,
  loading = false,
  justRefreshed = false,
  label = 'Refresh',
  className = '',
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={loading}
      title={label}
      className={`inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl border disabled:opacity-70 transition cursor-pointer shrink-0 ${
        justRefreshed
          ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-300 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300'
          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-slate-800 hover:border-blue-600 dark:hover:border-yellow-400 text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-yellow-400'
      } ${className}`}
    >
      {justRefreshed ? (
        <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
      ) : (
        <RefreshCw
          className={`w-3.5 h-3.5 ${
            loading ? 'animate-spin text-blue-600 dark:text-yellow-400' : ''
          }`}
        />
      )}
      <span>{loading ? 'Refreshing...' : justRefreshed ? 'Updated' : label}</span>
    </button>
  );
}