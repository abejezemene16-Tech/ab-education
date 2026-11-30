import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  CheckCircle2,
  UserCog,
  Compass,
  PlayCircle,
  Terminal,
  XCircle,
  ClipboardList,
  Award,
  ExternalLink,
  Sparkles,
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
  const [quizStats, setQuizStats] = useState({
    passed_quizzes: 0,
    attempts: [],
  });
  const [certificates, setCertificates] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const loadDashboardData = async () => {
      try {
        const [enrollRes, subRes, quizRes, certRes] = await Promise.all([
          api.get('/progress/my-enrollments'),
          api.get('/exercises/my-submissions').catch(() => ({
            data: { completed_exercises: 0, submissions: [] },
          })),
          api.get('/quizzes/my-attempts').catch(() => ({
            data: { passed_quizzes: 0, attempts: [] },
          })),
          api.get('/certificates/my').catch(() => ({
            data: { certificates: [] },
          })),
        ]);
        if (!isMounted) return;
        setEnrollments(enrollRes.data.enrollments || []);
        setExerciseStats({
          completed_exercises: subRes.data.completed_exercises || 0,
          submissions: subRes.data.submissions || [],
        });
        setQuizStats({
          passed_quizzes: quizRes.data.passed_quizzes || 0,
          attempts: quizRes.data.attempts || [],
        });
        setCertificates(certRes.data.certificates || []);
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

  const stats = [
    {
      label: 'Enrolled Courses',
      value: enrollments.length,
      icon: BookOpen,
      iconBg: 'bg-linear-to-br from-blue-600 to-cyan-500 text-white shadow-sm shadow-blue-500/25',
      cardTint:
        'bg-linear-to-br from-blue-50/85 via-white to-white dark:from-slate-900 dark:via-blue-950/35 dark:to-slate-900',
      topBar: 'from-blue-600 to-cyan-400',
    },
    {
      label: 'Lessons Completed',
      value: completedLessonsTotal,
      icon: CheckCircle2,
      iconBg:
        'bg-linear-to-br from-emerald-600 to-cyan-600 text-white shadow-sm shadow-emerald-500/25',
      cardTint:
        'bg-linear-to-br from-emerald-50/75 via-white to-white dark:from-slate-900 dark:via-emerald-950/25 dark:to-slate-900',
      topBar: 'from-emerald-500 to-cyan-400',
    },
    {
      label: 'Exercises Passed',
      value: exerciseStats.completed_exercises,
      icon: Terminal,
      iconBg: 'bg-linear-to-br from-cyan-600 to-blue-600 text-white shadow-sm shadow-cyan-500/25',
      cardTint:
        'bg-linear-to-br from-cyan-50/80 via-white to-white dark:from-slate-900 dark:via-cyan-950/30 dark:to-slate-900',
      topBar: 'from-cyan-500 to-blue-500',
    },
    {
      label: 'Quizzes Passed',
      value: quizStats.passed_quizzes,
      icon: ClipboardList,
      iconBg:
        'bg-linear-to-br from-indigo-600 to-blue-500 text-white shadow-sm shadow-indigo-500/25',
      cardTint:
        'bg-linear-to-br from-indigo-50/80 via-white to-white dark:from-slate-900 dark:via-indigo-950/35 dark:to-slate-900',
      topBar: 'from-indigo-600 to-blue-400',
    },
    {
      label: 'Certificates Earned',
      value: certificates.length,
      icon: Award,
      iconBg:
        'bg-linear-to-br from-amber-500 to-orange-500 text-white shadow-sm shadow-amber-500/25',
      cardTint:
        'bg-linear-to-br from-amber-50/80 via-white to-white dark:from-slate-900 dark:via-amber-950/25 dark:to-slate-900',
      topBar: 'from-amber-500 to-yellow-400',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-2xl border border-blue-200/80 dark:border-blue-900/60 bg-linear-to-br from-blue-50/90 via-white to-cyan-50/85 dark:from-slate-900 dark:via-blue-950/60 dark:to-slate-900 shadow-sm overflow-hidden dash-float-panel">
        <div className="h-1.5 w-full bg-linear-to-r from-blue-600 via-cyan-500 to-amber-400" />
        <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-blue-600/10 dark:bg-cyan-400/15 text-blue-700 dark:text-cyan-300 border border-blue-200/80 dark:border-cyan-500/30">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Student Workspace
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
              Welcome back, <span className="brand-text-gradient">{user?.full_name}!</span>
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Continue your enrolled courses, complete quizzes, and download your QR-verified
              certificates.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 bg-white dark:bg-slate-800/90 hover:bg-blue-50 dark:hover:bg-slate-700 border border-blue-200/80 dark:border-slate-700 text-blue-800 dark:text-cyan-300 font-bold text-sm px-4 py-2.5 rounded-xl shadow-xs hover:-translate-y-0.5 transition-all duration-200"
            >
              <UserCog className="w-4 h-4" />
              Profile
            </Link>
            <Link
              to="/courses"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 hover:-translate-y-0.5 text-white font-bold text-sm px-4 py-2.5 rounded-xl shadow-md shadow-blue-600/25 transition-all duration-200"
            >
              <Compass className="w-4 h-4" />
              Browse Courses
            </Link>
          </div>
        </div>
      </div>

      {/* Interactive Floating KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className={`relative overflow-hidden border border-blue-200/70 dark:border-slate-800 rounded-2xl shadow-sm p-4 flex items-center gap-3.5 dash-float-card ${item.cardTint}`}
            >
              <div className={`absolute top-0 inset-x-0 h-1 bg-linear-to-r ${item.topBar}`} />
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${item.iconBg}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300 truncate">
                  {item.label}
                </p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {item.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Enrolled Courses */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            My Enrolled Courses
          </h2>
          <Link
            to="/courses"
            className="text-sm font-bold text-blue-600 dark:text-cyan-400 hover:underline transition"
          >
            Explore more →
          </Link>
        </div>

        {loading ? (
          <div className="bg-white border border-blue-200/70 dark:border-slate-800 rounded-2xl p-10 text-center text-sm text-slate-500">
            Loading your courses...
          </div>
        ) : enrollments.length === 0 ? (
          <div className="bg-white border border-blue-200/70 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden dash-float-panel">
            <div className="h-1 w-full bg-linear-to-r from-blue-600 via-cyan-500 to-amber-400" />
            <div className="p-10 text-center">
              <BookOpen className="w-10 h-10 text-blue-500 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-slate-900">No courses enrolled yet</h3>
              <p className="text-sm text-slate-600 mt-1 mb-5 max-w-md mx-auto">
                Browse the AB Education catalog and enroll in your first course to start practicing.
              </p>
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 hover:-translate-y-0.5 text-white font-bold text-sm px-5 py-2.5 rounded-xl shadow-md shadow-blue-600/25 transition-all duration-200"
              >
                <Compass className="w-4 h-4" />
                Browse Courses
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enrollments.map((item) => (
              <div
                key={item.enrollment_id}
                className="relative overflow-hidden bg-linear-to-br from-white via-white to-blue-50/45 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/30 border border-blue-200/75 dark:border-slate-800 rounded-2xl shadow-sm p-6 flex flex-col justify-between space-y-5 dash-float-card"
              >
                <div className="absolute top-0 inset-x-0 h-1 bg-linear-to-r from-blue-600 via-cyan-500 to-amber-400" />
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-blue-600 dark:text-cyan-400 uppercase tracking-wide">
                      {item.category_name}
                    </span>
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100/90 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300">
                      {item.difficulty}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white line-clamp-2">
                    {item.title}
                  </h3>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Instructor: {item.instructor_name}
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-600 dark:text-slate-300">
                        {item.completed_lessons} / {item.total_lessons} lessons
                      </span>
                      <span className="text-blue-600 dark:text-cyan-400 font-bold">
                        {item.progress_percent}%
                      </span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-200/90 dark:bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          item.progress_percent === 100
                            ? 'bg-linear-to-r from-emerald-500 to-cyan-400'
                            : 'bg-linear-to-r from-blue-600 via-indigo-600 to-cyan-400'
                        }`}
                        style={{ width: `${item.progress_percent}%` }}
                      />
                    </div>
                  </div>

                  <Link
                    to={`/courses/${item.course_id}`}
                    className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 hover:-translate-y-0.5 text-white text-sm font-bold py-2.5 rounded-xl shadow-md shadow-blue-600/20 transition-all duration-200"
                  >
                    <PlayCircle className="w-4 h-4" />
                    {item.progress_percent === 100 ? 'Open Course & Quizzes' : 'Continue Learning'}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Earned Certificates */}
      {certificates.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-500" />
            <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
              My Earned Certificates
            </h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {certificates.map((cert) => (
              <div
                key={cert.id}
                className="relative overflow-hidden bg-linear-to-br from-amber-50/85 via-white to-blue-50/75 dark:from-slate-900 dark:via-blue-950/40 dark:to-amber-950/25 border border-amber-300/80 dark:border-amber-500/40 rounded-2xl shadow-sm p-5 flex flex-col justify-between space-y-4 dash-float-card"
              >
                <div className="absolute top-0 inset-x-0 h-1 bg-linear-to-r from-amber-400 via-yellow-300 to-blue-600" />
                <div className="space-y-1.5 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono font-bold text-blue-700 dark:text-cyan-300 bg-blue-50 dark:bg-blue-950/70 border border-blue-200/70 dark:border-cyan-500/30 px-2.5 py-0.5 rounded-lg">
                      {cert.certificate_code}
                    </span>
                    <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                      {new Date(cert.issued_at).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                    {cert.course_title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {cert.category_name} • Instructor: {cert.instructor_name}
                  </p>
                </div>

                <Link
                  to={`/verify/${cert.certificate_code}`}
                  className="w-full inline-flex items-center justify-center gap-1.5 bg-blue-600 hover:bg-blue-700 hover:-translate-y-0.5 text-white text-xs font-bold py-2.5 rounded-xl shadow-md shadow-blue-600/20 transition-all duration-200"
                >
                  <Award className="w-3.5 h-3.5 text-amber-300" />
                  View &amp; Print QR Certificate
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Activity Tables: Quiz Attempts & Exercise Submissions */}
      {(quizStats.attempts.length > 0 || exerciseStats.submissions.length > 0) && (
        <div className="grid lg:grid-cols-2 gap-6">
          {/* Recent Quiz Attempts */}
          {quizStats.attempts.length > 0 && (
            <div className="bg-white border border-blue-200/70 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden dash-float-panel">
              <div className="h-1 w-full bg-linear-to-r from-indigo-600 via-blue-500 to-cyan-400" />
              <div className="px-6 py-4 bg-linear-to-r from-blue-50/70 via-white to-cyan-50/50 dark:from-slate-900 dark:via-blue-950/35 dark:to-slate-900 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Recent Quiz Attempts
                </h2>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-100/80 dark:bg-blue-950/70 text-blue-700 dark:text-cyan-300">
                  Latest {Math.min(quizStats.attempts.length, 6)}
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {quizStats.attempts.slice(0, 6).map((att) => (
                  <div
                    key={att.id}
                    className="px-6 py-3.5 flex items-center justify-between gap-3 hover:bg-blue-50/45 dark:hover:bg-blue-950/25 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {att.passed ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {att.quiz_title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {att.course_title} • {new Date(att.submitted_at).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span
                        className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${
                          att.passed
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                            : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {att.score}%
                      </span>
                      <Link
                        to={`/quizzes/${att.quiz_id}`}
                        className="text-xs font-bold text-blue-600 dark:text-cyan-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 px-2.5 py-1 rounded-lg hover:-translate-y-0.5 transition-all duration-200"
                      >
                        Open →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent Exercise Submissions */}
          {exerciseStats.submissions.length > 0 && (
            <div className="bg-white border border-blue-200/70 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden dash-float-panel">
              <div className="h-1 w-full bg-linear-to-r from-blue-600 via-cyan-500 to-amber-400" />
              <div className="px-6 py-4 bg-linear-to-r from-cyan-50/60 via-white to-blue-50/60 dark:from-slate-900 dark:via-blue-950/35 dark:to-slate-900 border-b border-slate-200 flex items-center justify-between">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Recent Exercise Submissions
                </h2>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-cyan-100/80 dark:bg-cyan-950/70 text-cyan-800 dark:text-cyan-300">
                  Latest {Math.min(exerciseStats.submissions.length, 6)}
                </span>
              </div>
              <div className="divide-y divide-slate-100">
                {exerciseStats.submissions.slice(0, 6).map((sub) => (
                  <div
                    key={sub.id}
                    className="px-6 py-3.5 flex items-center justify-between gap-3 hover:bg-blue-50/45 dark:hover:bg-blue-950/25 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {sub.status === 'passed' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {sub.exercise_title}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {sub.course_title} • {new Date(sub.submitted_at).toLocaleString()}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 shrink-0">
                      <span
                        className={`text-xs font-bold uppercase px-2.5 py-0.5 rounded-full ${
                          sub.status === 'passed'
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                            : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                        }`}
                      >
                        {sub.status}
                      </span>
                      <Link
                        to={`/exercises/${sub.exercise_id}`}
                        className="text-xs font-bold text-blue-600 dark:text-cyan-400 hover:bg-blue-50 dark:hover:bg-blue-950/50 px-2.5 py-1 rounded-lg hover:-translate-y-0.5 transition-all duration-200"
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
      )}
    </div>
  );
}