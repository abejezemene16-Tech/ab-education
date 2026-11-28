import { Link } from 'react-router-dom';
import { Layers, Users, BookOpen, PlusCircle, UserCog } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function InstructorDashboard() {
  const { user } = useAuth();

  const stats = [
    { label: 'Created Courses', value: '0', icon: Layers, color: 'text-blue-600 bg-blue-50' },
    { label: 'Enrolled Students', value: '0', icon: Users, color: 'text-amber-600 bg-amber-50' },
    { label: 'Published Lessons', value: '0', icon: BookOpen, color: 'text-emerald-600 bg-emerald-50' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-amber-600">
            Instructor Studio
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Hello, {user?.full_name}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Build courses, organize modules & lessons, and create interactive exercises.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/profile"
            className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm px-4 py-2.5 rounded-xl transition"
          >
            <UserCog className="w-4 h-4" />
            Profile
          </Link>
          <button
            type="button"
            disabled
            title="Coming in Phase 3"
            className="inline-flex items-center gap-2 bg-blue-600/60 text-white font-semibold text-sm px-4 py-2.5 rounded-xl cursor-not-allowed"
          >
            <PlusCircle className="w-4 h-4" />
            New Course (Phase 3)
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid sm:grid-cols-3 gap-6">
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

      {/* Instructor Courses Placeholder */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-8 text-center">
        <Layers className="w-10 h-10 text-slate-400 mx-auto mb-3" />
        <h2 className="text-lg font-bold text-slate-900">Your courses will appear here</h2>
        <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
          In Phase 3, you will be able to create courses, add modules and lessons, and publish them to students.
        </p>
      </div>
    </div>
  );
}