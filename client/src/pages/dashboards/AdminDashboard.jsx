import { Link } from 'react-router-dom';
import { ShieldCheck, Users, Layers, Award, UserCog } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminDashboard() {
  const { user } = useAuth();

  const stats = [
    { label: 'Total Users', value: '—', icon: Users, color: 'text-blue-600 bg-blue-50' },
    { label: 'Total Courses', value: '—', icon: Layers, color: 'text-amber-600 bg-amber-50' },
    { label: 'Certificates Issued', value: '—', icon: Award, color: 'text-emerald-600 bg-emerald-50' },
    { label: 'System Status', value: 'Active', icon: ShieldCheck, color: 'text-indigo-600 bg-indigo-50' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-indigo-600">
            Admin Control Center
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Platform Administration — {user?.full_name}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage users, approve courses, review content reports, and monitor analytics.
          </p>
        </div>
        <Link
          to="/profile"
          className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm px-4 py-2.5 rounded-xl transition self-start sm:self-auto"
        >
          <UserCog className="w-4 h-4" />
          Edit Profile
        </Link>
      </div>

      {/* KPI Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 flex items-center gap-4"
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600">{item.label}</p>
                <p className="text-2xl font-bold text-slate-900">{item.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Admin Controls Info */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-8 text-center">
        <ShieldCheck className="w-10 h-10 text-slate-400 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-900">Admin Management Tools</h2>
        <p className="text-sm text-slate-600 mt-1 max-w-lg mx-auto">
          User management tables, category controls, and platform analytics charts will be connected here as we build the core modules.
        </p>
      </div>
    </div>
  );
}