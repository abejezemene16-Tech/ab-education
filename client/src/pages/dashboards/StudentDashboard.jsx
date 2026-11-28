import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  TrendingUp,
  UserCog,
  Compass,
  PlayCircle,
  Terminal,
  XCircle,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState([]);
  const [exerciseStats, setExerciseStats] = useState({
    completed_exercises: 0,
    submissions: [],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const loadDashboardData = async () => {
      try {
        const [enrollRes, subRes] = await Promise.all([
          api.get('/progress/my-enrollments'),
          api.get('/exercises/my-submissions').catch(() => ({
            data: { completed_exercises: 0, submissions: [] },
          })),
        ]);
        if (!isMounted) return;
        setEnrollments(enrollRes.data.enrollments || []);
        setExerciseStats({
          completed_exercises: subRes.data.completed_exercises || 0,
          submissions: subRes.data.submissions || [],
        });
      } catch {
        if (isMounted) setEnrollments([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    loadDashboardData();
    return () => {
      isMounted = false;
    };
  }, []);

  const completedLessonsTotal = enrollments.reduce(
    (sum, item) => sum + Number(item.completed_lessons || 0),
    0
  );
  const averageProgress =
    enrollments.length > 0
      ? Math.round(
          enrollments.reduce((sum, item) => sum + Number(item.progress_percent || 0), 0) /
            enrollments.length
        )
      : 0;

  const stats = [
    {
      label: 'Enrolled Courses',
      value: enrollments.length,
      icon: BookOpen,
      color: 'text-blue-600 bg-blue-50',
    },
    {
      label: 'Lessons Completed',
      value: completedLessonsTotal,
      icon: CheckCircle2,
      color: 'text-emerald-600 bg-emerald-50',
    },
    {
      label: 'Exercises Passed',
      value: exerciseStats.completed_exercises,
      icon: Terminal,
      color: 'text-indigo-600 bg-indigo-50',
    },
    {
      label: 'Average Progress',
      value: `${averageProgress}%`,
      icon: TrendingUp,
      color: 'text-amber-600 bg-amber-50',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-blue-600">
            Student Workspace
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Welcome back, {user?.full_name}!
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Continue your enrolled courses, practice coding exercises, and track your progress.
          </p>
        </div>
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <Link
            to="/profile"
            className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm px-4 py-2.5 rounded-xl transition"
          >
            <UserCog className="w-4 h-4" />
            Profile
          </Link>
          <Link
            to="/courses"
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-4 py-2.5 rounded-xl shadow-sm transition"
          >
            <Compass className="w-4 h-4" />
            Browse Courses
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 flex items-center gap-4"
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-600">{item.label}</p>
                <p className="text-2xl font-bold text-slate-900">{item.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Enrolled Courses */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">My Enrolled Courses</h2>
          <Link to="/courses" className="text-sm font-semibold text-blue-600 hover:underline">
            Explore more →
          </Link>
        </div>

        {loading ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-500">
            Loading your courses...
          </div>
        ) : enrollments.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-10 text-center">
            <BookOpen className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-900">No courses enrolled yet</h3>
            <p className="text-sm text-slate-600 mt-1 mb-5 max-w-md mx-auto">
              Browse the AB Education catalog and enroll in your first course to start practicing.
            </p>
            <Link
              to="/courses"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-sm transition"
            >
              <Compass className="w-4 h-4" />
              Browse Courses
            </Link>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enrollments.map((item) => (
              <div
                key={item.enrollment_id}
                className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 flex flex-col justify-between space-y-5"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-blue-600 uppercase">
                      {item.category_name}
                    </span>
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {item.difficulty}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 line-clamp-2">{item.title}</h3>
                  <p className="text-xs text-slate-500">Instructor: {item.instructor_name}</p>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-600">
                        {item.completed_lessons} / {item.total_lessons} lessons
                      </span>
                      <span className="text-blue-600">{item.progress_percent}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          item.progress_percent === 100 ? 'bg-emerald-500' : 'bg-blue-600'
                        }`}
                        style={{ width: `${item.progress_percent}%` }}
                      />
                    </div>
                  </div>

                  <Link
                    to={`/courses/${item.course_id}`}
                    className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2.5 rounded-xl transition"
                  >
                    <PlayCircle className="w-4 h-4" />
                    {item.progress_percent === 100 ? 'Review Course' : 'Continue Learning'}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Recent Coding Exercise Submissions */}
      {exerciseStats.submissions.length > 0 && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-900">Recent Exercise Submissions</h2>
            <span className="text-xs text-slate-500">
              Showing latest {Math.min(exerciseStats.submissions.length, 6)}
            </span>
          </div>
          <div className="divide-y divide-slate-100">
            {exerciseStats.submissions.slice(0, 6).map((sub) => (
              <div
                key={sub.id}
                className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-3 hover:bg-slate-50/70"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {sub.status === 'passed' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {sub.exercise_title}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {sub.course_title} • {new Date(sub.submitted_at).toLocaleString()}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span
                    className={`text-xs font-bold uppercase px-2.5 py-0.5 rounded-full ${
                      sub.status === 'passed'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-rose-100 text-rose-700'
                    }`}
                  >
                    {sub.status}
                  </span>
                  <Link
                    to={`/exercises/${sub.exercise_id}`}
                    className="text-xs font-semibold text-blue-600 hover:underline"
                  >
                    Open →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}