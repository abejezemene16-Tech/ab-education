import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  ClipboardList,
  Award,
  BarChart3,
  Code2,
  Settings,
  CheckCircle2,
  XCircle,
  TrendingUp,
  ArrowRight,
  Compass,
  ExternalLink,
  Search,
  Terminal,
  Play,
  Sparkles,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../components/DashboardLayout';
import RefreshButton from '../../components/RefreshButton';
import CourseBrandIcon from '../../components/CourseBrandIcon';
import AccountSettingsPanel from '../../components/AccountSettingsPanel';
import CodeEditor from '../../components/CodeEditor';
import AiAssistantDrawer from '../../components/AiAssistantDrawer';

const STUDENT_NOTIF_OPTIONS = [
  {
    key: 'studEmailSummaries',
    title: 'Email summaries',
    desc: 'Account alerts and completion receipts',
    defaultValue: true,
  },
  {
    key: 'studCourseUpdates',
    title: 'Course updates',
    desc: 'New lessons published in enrolled courses',
    defaultValue: true,
  },
  {
    key: 'studAssessmentReminders',
    title: 'Assessment reminders',
    desc: 'Pending quizzes and exercises',
    defaultValue: false,
  },
];

function getShortTrackLabel(categoryName = '', title = '') {
  const text = `${categoryName} ${title}`.toLowerCase();
  if (text.includes('html') || text.includes('css')) return 'HTML/CSS';
  if (text.includes('javascript')) return 'JS';
  if (text.includes('react') && !text.includes('native')) return 'React';
  if (text.includes('python')) return 'Python';
  if (text.includes('mobile') || text.includes('native')) return 'Mobile';
  if (text.includes('ai') || text.includes('machine')) return 'AI & ML';
  if (text.includes('git')) return 'Git';
  if (text.includes('sql') || text.includes('database') || text.includes('mysql')) return 'SQL';
  if (text.includes('node') || text.includes('backend')) return 'Node.js';
  const fallback = categoryName || title || 'Course';
  return fallback.length > 9 ? `${fallback.slice(0, 8)}…` : fallback;
}

function CircularProgressRing({
  percent,
  label,
  sublabel,
  strokeColor = '#2563EB',
  tooltipTitle,
  tooltipRows = [],
  onClick,
}) {
  const [hovered, setHovered] = useState(false);

  const safePct = Math.max(0, Math.min(100, Number(percent) || 0));
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (safePct / 100) * circumference;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      className={`relative flex items-center gap-4 p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border transition dash-float-card ${
        hovered
          ? 'border-blue-500 bg-blue-50/50 dark:bg-slate-800'
          : 'border-slate-200/70 dark:border-slate-700'
      } ${onClick ? 'cursor-pointer' : ''}`}
    >
      {hovered && tooltipRows.length > 0 && (
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full z-30 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl px-3.5 py-2.5 min-w-44 pointer-events-none">
          <p className="text-xs font-extrabold text-slate-900 dark:text-white mb-1">
            {tooltipTitle || label}
          </p>
          <div className="space-y-0.5">
            {tooltipRows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-4 text-[11px]"
              >
                <span className="text-slate-500 dark:text-slate-400">{row.label}</span>
                <span className="font-extrabold text-blue-600 dark:text-yellow-400">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="relative w-20 h-20 shrink-0">
        <svg viewBox="0 0 84 84" className="w-full h-full -rotate-90">
          <circle
            cx="42"
            cy="42"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={hovered ? '9.5' : '8'}
            className="text-slate-200 dark:text-slate-700 transition-all duration-200"
          />
          <circle
            cx="42"
            cy="42"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={hovered ? '9.5' : '8'}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-300"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-extrabold text-slate-900 dark:text-white">{safePct}%</span>
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate">{label}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{sublabel}</p>
      </div>
    </div>
  );
}

async function fetchStudentWorkspace(forceFresh = false) {
  const config = forceFresh ? { params: { _t: Date.now() } } : undefined;
  const [enrollRes, subRes, quizRes, certRes] = await Promise.all([
    api.get('/progress/my-enrollments', config),
    api.get('/exercises/my-submissions', config).catch(() => ({
      data: { completed_exercises: 0, submissions: [] },
    })),
    api.get('/quizzes/my-attempts', config).catch(() => ({
      data: { passed_quizzes: 0, attempts: [] },
    })),
    api.get('/certificates/my', config).catch(() => ({
      data: { certificates: [] },
    })),
  ]);

  return {
    enrollments: enrollRes.data.enrollments || [],
    exerciseStats: {
      completed_exercises: subRes.data.completed_exercises || 0,
      submissions: subRes.data.submissions || [],
    },
    quizStats: {
      passed_quizzes: quizRes.data.passed_quizzes || 0,
      attempts: quizRes.data.attempts || [],
    },
    certificates: certRes.data.certificates || [],
  };
}

export default function StudentDashboard() {
  const { user } = useAuth();
  const refreshTimerRef = useRef(null);

  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [justRefreshed, setJustRefreshed] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [aiGuideOpen, setAiGuideOpen] = useState(false);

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

  // Filters
  const [courseSearch, setCourseSearch] = useState('');
  const [courseStatusFilter, setCourseStatusFilter] = useState('all');

  // Interactive Chart Hover States
  const [hoveredCourseBarId, setHoveredCourseBarId] = useState(null);
  const [hoveredDonutKey, setHoveredDonutKey] = useState(null);

  const applyWorkspacePayload = (payload) => {
    setEnrollments(payload.enrollments);
    setExerciseStats(payload.exerciseStats);
    setQuizStats(payload.quizStats);
    setCertificates(payload.certificates);
    setLastSyncedAt(new Date());
  };

  useEffect(() => {
    let isMounted = true;

    const loadInitial = async () => {
      try {
        const payload = await fetchStudentWorkspace(false);
        if (!isMounted) return;
        applyWorkspacePayload(payload);
      } catch {
        if (isMounted) setEnrollments([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadInitial();

    return () => {
      isMounted = false;
      if (refreshTimerRef.current) {
        window.clearTimeout(refreshTimerRef.current);
      }
    };
  }, []);

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    setJustRefreshed(false);
    const startedAt = Date.now();

    try {
      const payload = await fetchStudentWorkspace(true);
      const elapsed = Date.now() - startedAt;
      if (elapsed < 450) {
        await new Promise((resolve) => window.setTimeout(resolve, 450 - elapsed));
      }
      applyWorkspacePayload(payload);
      setJustRefreshed(true);
      if (refreshTimerRef.current) window.clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = window.setTimeout(() => setJustRefreshed(false), 2000);
    } catch {
      // keep existing state on transient error
    } finally {
      setRefreshing(false);
    }
  };

  // ==========================================
  // COMPUTED METRICS & ANALYTICS
  // ==========================================
  const completedLessonsTotal = enrollments.reduce(
    (sum, item) => sum + Number(item.completed_lessons || 0),
    0
  );
  const totalLessonsAcrossEnrolled = enrollments.reduce(
    (sum, item) => sum + Number(item.total_lessons || 0),
    0
  );

  const completedCoursesCount = enrollments.filter(
    (e) => Number(e.progress_percent) === 100
  ).length;
  const inProgressCoursesCount = enrollments.filter(
    (e) => Number(e.progress_percent) > 0 && Number(e.progress_percent) < 100
  ).length;
  const notStartedCoursesCount = enrollments.filter(
    (e) => Number(e.progress_percent) === 0
  ).length;

  const avgProgress =
    enrollments.length > 0
      ? Math.round(
          enrollments.reduce((sum, item) => sum + Number(item.progress_percent || 0), 0) /
            enrollments.length
        )
      : 0;

  const totalQuizAttempts = quizStats.attempts.length;
  const passedQuizAttempts = quizStats.attempts.filter((a) => a.passed).length;
  const quizPassRate =
    totalQuizAttempts > 0 ? Math.round((passedQuizAttempts / totalQuizAttempts) * 100) : 0;

  const totalExerciseSubs = exerciseStats.submissions.length;
  const passedExerciseSubs = exerciseStats.submissions.filter((s) => s.status === 'passed').length;
  const exercisePassRate =
    totalExerciseSubs > 0 ? Math.round((passedExerciseSubs / totalExerciseSubs) * 100) : 0;

  // Next active course for "Continue Learning" shortcut
  const primaryCourse =
    enrollments.find((e) => Number(e.progress_percent) < 100) || enrollments[0] || null;

  // Interactive Course Breakdown Donut
  const totalForDonut = Math.max(1, enrollments.length);
  const hasEnrolled = enrollments.length > 0;
  const donutRadius = 46;
  const donutCircumference = 2 * Math.PI * donutRadius;

  const completedPct = hasEnrolled
    ? Math.round((completedCoursesCount / totalForDonut) * 100)
    : 0;
  const inProgressPct = hasEnrolled
    ? Math.round((inProgressCoursesCount / totalForDonut) * 100)
    : 0;
  const notStartedPct = hasEnrolled ? Math.max(0, 100 - completedPct - inProgressPct) : 0;

  const completedArc = (completedPct / 100) * donutCircumference;
  const inProgressArc = (inProgressPct / 100) * donutCircumference;
  const notStartedArc = (notStartedPct / 100) * donutCircumference;

  const courseSegments = [
    {
      key: 'completed',
      label: 'Completed',
      count: completedCoursesCount,
      pct: completedPct,
      color: '#10B981',
      dotClass: 'bg-emerald-500',
      arc: completedArc,
      offset: 0,
    },
    {
      key: 'in_progress',
      label: 'In Progress',
      count: inProgressCoursesCount,
      pct: inProgressPct,
      color: '#2563EB',
      dotClass: 'bg-blue-600',
      arc: inProgressArc,
      offset: -completedArc,
    },
    {
      key: 'not_started',
      label: 'Not Started',
      count: notStartedCoursesCount,
      pct: notStartedPct,
      color: '#FACC15',
      dotClass: 'bg-yellow-400',
      arc: notStartedArc,
      offset: -(completedArc + inProgressArc),
    },
  ];

  const activeHoveredDonut = courseSegments.find((s) => s.key === hoveredDonutKey) || null;
  const hoveredBarCourse =
    enrollments.find((e) => e.enrollment_id === hoveredCourseBarId) || null;

  const filteredEnrollments = enrollments.filter((item) => {
    const pct = Number(item.progress_percent || 0);
    const matchesStatus =
      courseStatusFilter === 'all' ||
      (courseStatusFilter === 'completed' && pct === 100) ||
      (courseStatusFilter === 'in_progress' && pct > 0 && pct < 100) ||
      (courseStatusFilter === 'not_started' && pct === 0);
    const q = courseSearch.trim().toLowerCase();
    const matchesQuery =
      !q ||
      item.title.toLowerCase().includes(q) ||
      (item.category_name || '').toLowerCase().includes(q) ||
      (item.instructor_name || '').toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const handleJumpToCoursesByStatus = (statusKey) => {
    setCourseStatusFilter(statusKey);
    setActiveTab('courses');
  };

  // Sidebar Sections
  const sidebarSections = [
    {
      title: 'Learning',
      items: [
        { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'courses', label: 'My Courses', icon: BookOpen, badge: enrollments.length || null },
        {
          id: 'assessments',
          label: 'Quizzes & Labs',
          icon: ClipboardList,
          badge: quizStats.attempts.length + exerciseStats.submissions.length || null,
        },
        {
          id: 'certificates',
          label: 'Certificates',
          icon: Award,
          badge: certificates.length || null,
        },
        { id: 'analytics', label: 'Learning Analytics', icon: BarChart3 },
        { id: 'playground', label: 'Code Playground', icon: Code2 },
      ],
    },
    {
      title: 'Account',
      items: [{ id: 'settings', label: 'Account Settings', icon: Settings }],
    },
  ];

  const firstName = (user?.full_name || 'Learner').split(' ')[0];

  const tabMetaMap = {
    overview: {
      title: `Welcome back, ${firstName}`,
      subtitle: 'Continue your enrolled tracks, pass coding labs & exams, and earn QR diplomas.',
    },
    courses: {
      title: 'My Courses',
      subtitle: 'All courses you are currently enrolled in with live lesson completion tracking.',
    },
    assessments: {
      title: 'Quizzes & Coding Labs',
      subtitle: 'Review your recent exam scores and auto-graded coding exercise submissions.',
    },
    certificates: {
      title: 'Certificates',
      subtitle: 'View, share, and print your QR-verified AB Education graduation certificates.',
    },
    analytics: {
      title: 'Learning Analytics',
      subtitle: 'Interactive charts of your course progress, exam accuracy, and lab performance.',
    },
    playground: {
      title: 'Code Playground',
      subtitle: 'Practice HTML, CSS, and JavaScript freely with instant preview and live console.',
    },
    settings: {
      title: 'Account Settings',
      subtitle: 'Update your profile photo, password, notification alerts, and code editor setup.',
    },
  };

  const currentMeta = tabMetaMap[activeTab] || tabMetaMap.overview;

  const headerActions = (
    <>
      {lastSyncedAt && (
        <span className="hidden sm:inline text-[11px] font-medium text-slate-400 mr-1">
          Synced{' '}
          {lastSyncedAt.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })}
        </span>
      )}
      <RefreshButton
        onClick={handleRefresh}
        loading={refreshing}
        justRefreshed={justRefreshed}
      />
      <button
        type="button"
        onClick={() => setAiGuideOpen(true)}
        className="inline-flex items-center gap-1.5 bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-xs font-bold px-3.5 py-2 rounded-xl transition cursor-pointer"
      >
        <Sparkles className="w-3.5 h-3.5" />
        AI Guide
      </button>
      {activeTab !== 'playground' && (
        <button
          type="button"
          onClick={() => setActiveTab('playground')}
          className="inline-flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-600 text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-yellow-400 text-xs font-bold px-3.5 py-2 rounded-xl transition cursor-pointer"
        >
          <Code2 className="w-3.5 h-3.5" />
          Playground
        </button>
      )}
      {primaryCourse ? (
        <Link
          to={`/courses/${primaryCourse.course_id}`}
          className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition"
        >
          <span>Continue Learning</span>
          <ArrowRight className="w-3.5 h-3.5 text-yellow-400" />
        </Link>
      ) : (
        <Link
          to="/courses"
          className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition"
        >
          <Compass className="w-3.5 h-3.5 text-yellow-400" />
          Browse Courses
        </Link>
      )}
    </>
  );

  return (
    <DashboardLayout
      sections={sidebarSections}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      pageTitle={currentMeta.title}
      pageSubtitle={currentMeta.subtitle}
      headerActions={headerActions}
      roleBadgeText="Active Learner"
    >
      {loading && activeTab !== 'settings' && activeTab !== 'playground' ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-12 text-center text-sm text-slate-500">
          Loading your learning workspace...
        </div>
      ) : (
        <>
          {/* ==========================================
              TAB 1: STUDENT OVERVIEW
              ========================================== */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* 4 Clean Borderless White KPI Cards (Hover Blue Outline & Shadow Only) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  {
                    label: `Enrolled • ${completedCoursesCount} completed`,
                    value: enrollments.length,
                    icon: BookOpen,
                    onClick: () => setActiveTab('courses'),
                  },
                  {
                    label: `Average Progress (${completedLessonsTotal} lessons)`,
                    value: `${avgProgress}%`,
                    icon: TrendingUp,
                    onClick: () => setActiveTab('analytics'),
                  },
                  {
                    label: `Quizzes Passed (${exerciseStats.completed_exercises} labs)`,
                    value:
                      totalQuizAttempts > 0
                        ? `${quizStats.passed_quizzes}/${totalQuizAttempts}`
                        : quizStats.passed_quizzes,
                    icon: ClipboardList,
                    onClick: () => setActiveTab('assessments'),
                  },
                  {
                    label: 'Certificates Earned',
                    value: certificates.length,
                    icon: Award,
                    onClick: () => setActiveTab('certificates'),
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.label}
                      type="button"
                      onClick={card.onClick}
                      className="text-left bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-5 flex items-center justify-between gap-4 dash-float-card cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                          {card.label}
                        </p>
                        <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1.5">
                          {card.value}
                        </p>
                      </div>
                      <div className="w-11 h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 text-blue-600 dark:text-yellow-400 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Row 2: Continue Learning + Certificates */}
              <div className="grid lg:grid-cols-12 gap-6">
                {/* Continue Learning Card */}
                <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-4 dash-float-panel">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                      Continue Learning
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('courses')}
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-yellow-400 hover:underline cursor-pointer"
                    >
                      All courses
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {enrollments.length === 0 ? (
                    <div className="py-10 text-center space-y-3">
                      <BookOpen className="w-9 h-9 text-blue-600 dark:text-yellow-400 mx-auto" />
                      <p className="text-sm font-bold text-slate-900 dark:text-white">
                        No courses enrolled yet
                      </p>
                      <p className="text-xs text-slate-500 max-w-sm mx-auto">
                        Explore the catalog to enroll in HTML, CSS, JavaScript, React, Python, Git,
                        SQL, Node.js, or AI tracks.
                      </p>
                      <Link
                        to="/courses"
                        className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition"
                      >
                        <Compass className="w-3.5 h-3.5 text-yellow-400" />
                        Browse Courses
                      </Link>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {enrollments.slice(0, 4).map((item) => {
                        const pct = Number(item.progress_percent || 0);
                        const isDone = pct === 100;
                        return (
                          <div
                            key={item.enrollment_id}
                            className="py-4 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center gap-4"
                          >
                            <CourseBrandIcon
                              categoryName={item.category_name}
                              title={item.title}
                              size="md"
                            />

                            <div className="flex-1 min-w-0 space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2 min-w-0">
                                  <h3 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                                    {item.title}
                                  </h3>
                                  <span
                                    className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${
                                      isDone
                                        ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                                        : 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                                    }`}
                                  >
                                    {isDone ? 'Completed' : 'In Progress'}
                                  </span>
                                </div>

                                <Link
                                  to={`/courses/${item.course_id}`}
                                  className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-yellow-400 transition shrink-0"
                                >
                                  <span>{isDone ? 'Review' : 'Resume'}</span>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                              </div>

                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {item.completed_lessons} of {item.total_lessons} lessons completed •
                                Instructor: {item.instructor_name}
                              </p>

                              <div className="flex items-center gap-3">
                                <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full transition-all duration-300 ${
                                      isDone ? 'bg-emerald-500' : 'bg-blue-600'
                                    }`}
                                    style={{ width: `${pct}%` }}
                                  />
                                </div>
                                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 w-9 text-right">
                                  {pct}%
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Certificates Quick Card */}
                <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 flex flex-col justify-between gap-4 dash-float-panel">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                        Certificates
                      </h2>
                      <button
                        type="button"
                        onClick={() => setActiveTab('certificates')}
                        className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 dark:text-yellow-400 hover:underline cursor-pointer"
                      >
                        Manage
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {certificates.length === 0 ? (
                      <div className="py-8 text-center space-y-2">
                        <Award className="w-9 h-9 text-slate-300 dark:text-slate-600 mx-auto" />
                        <p className="text-xs text-slate-500">
                          Complete 100% of lessons and pass all exams in any course to unlock your
                          QR diploma.
                        </p>
                      </div>
                    ) : (
                      <div className="divide-y divide-slate-100 dark:divide-slate-800">
                        {certificates.slice(0, 3).map((cert) => (
                          <div
                            key={cert.id}
                            className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                          >
                            <div className="flex items-start gap-2.5 min-w-0">
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                              <div className="min-w-0">
                                <p className="text-xs font-mono font-bold text-slate-900 dark:text-white truncate">
                                  {cert.certificate_code}
                                </p>
                                <p className="text-[11px] text-slate-500 truncate">
                                  {cert.course_title}
                                </p>
                                <p className="text-[10px] text-slate-400">
                                  {new Date(cert.issued_at).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric',
                                  })}
                                </p>
                              </div>
                            </div>
                            <Link
                              to={`/verify/${cert.certificate_code}`}
                              className="text-xs font-bold text-blue-600 dark:text-yellow-400 hover:underline shrink-0"
                            >
                              Verify
                            </Link>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('certificates')}
                    className="w-full py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-yellow-400 transition cursor-pointer"
                  >
                    View All Certificates
                  </button>
                </div>
              </div>

              {/* Row 3: Single-Row Compact Interactive Bar Chart + Assessment Mastery Rings */}
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 flex flex-col justify-between space-y-4 dash-float-panel">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                        Course Progress Chart
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {hoveredBarCourse ? (
                          <span className="font-bold text-blue-600 dark:text-yellow-400">
                            {hoveredBarCourse.title}: {hoveredBarCourse.progress_percent}% (
                            {hoveredBarCourse.completed_lessons}/{hoveredBarCourse.total_lessons}{' '}
                            lessons)
                          </span>
                        ) : (
                          'Hover any bar to inspect lessons completed or click to open'
                        )}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('analytics')}
                      className="text-xs font-bold text-blue-600 dark:text-yellow-400 hover:underline cursor-pointer shrink-0"
                    >
                      Full Analytics →
                    </button>
                  </div>

                  {enrollments.length === 0 ? (
                    <p className="text-xs text-slate-500 py-10 text-center">
                      Enroll in a course to see your live progress bars here.
                    </p>
                  ) : (
                    <div className="flex gap-2.5 pt-4">
                      {/* Y-Axis Percentage Ticks */}
                      <div className="flex flex-col justify-between text-[10px] font-mono text-slate-400 pb-6 pr-1 text-right shrink-0">
                        <span>100%</span>
                        <span>75%</span>
                        <span>50%</span>
                        <span>25%</span>
                        <span>0%</span>
                      </div>

                      {/* Single-Row Bar Chart (Never wraps to a second line) */}
                      <div className="flex-1 min-w-0 relative">
                        <div className="absolute inset-x-0 top-0 bottom-6 flex flex-col justify-between pointer-events-none">
                          {[100, 75, 50, 25, 0].map((tick) => (
                            <div
                              key={tick}
                              className="border-t border-dashed border-slate-200/90 dark:border-slate-800 w-full"
                            />
                          ))}
                        </div>

                        <div className="relative z-10 flex flex-nowrap items-end gap-1.5 sm:gap-2 h-48 pb-6">
                          {enrollments.map((item) => {
                            const pct = Number(item.progress_percent || 0);
                            const isHovered = hoveredCourseBarId === item.enrollment_id;
                            const barHeight = pct > 0 ? Math.max(8, pct) : 4;
                            const shortLabel = getShortTrackLabel(item.category_name, item.title);

                            return (
                              <Link
                                key={item.enrollment_id}
                                to={`/courses/${item.course_id}`}
                                onMouseEnter={() => setHoveredCourseBarId(item.enrollment_id)}
                                onMouseLeave={() => setHoveredCourseBarId(null)}
                                title={`${item.title} — ${pct}% (${item.completed_lessons}/${item.total_lessons} lessons)`}
                                className={`relative flex-1 min-w-0 h-full flex flex-col justify-end items-center rounded-lg px-0.5 transition ${
                                  isHovered ? 'bg-blue-50/70 dark:bg-slate-800/60' : ''
                                }`}
                              >
                                {isHovered && (
                                  <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full z-30 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg px-3 py-1.5 whitespace-nowrap pointer-events-none">
                                    <p className="text-[11px] font-extrabold text-slate-900 dark:text-white max-w-44 truncate">
                                      {item.title}
                                    </p>
                                    <p className="text-[11px] font-bold text-blue-600 dark:text-yellow-400">
                                      {pct}% ({item.completed_lessons}/{item.total_lessons})
                                    </p>
                                  </div>
                                )}

                                <div
                                  className={`w-full max-w-7 rounded-t-md transition-all duration-300 ${
                                    isHovered
                                      ? 'bg-yellow-400'
                                      : pct === 100
                                        ? 'bg-emerald-500'
                                        : 'bg-blue-600 dark:bg-blue-500'
                                  }`}
                                  style={{ height: `${barHeight}%` }}
                                />

                                <span
                                  className={`absolute -bottom-5.5 inset-x-0 text-center text-[10px] font-bold truncate px-0.5 transition ${
                                    isHovered
                                      ? 'text-blue-600 dark:text-yellow-400'
                                      : 'text-slate-500 dark:text-slate-400'
                                  }`}
                                >
                                  {shortLabel}
                                </span>
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Compact Circular Rings Summary */}
                <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-3.5 dash-float-panel">
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Assessment Mastery
                  </h2>
                  <CircularProgressRing
                    percent={quizPassRate}
                    label="Quiz Pass Rate"
                    sublabel={`${passedQuizAttempts} passed of ${totalQuizAttempts} attempts`}
                    strokeColor="#2563EB"
                    tooltipTitle="Exam Performance"
                    tooltipRows={[
                      { label: 'Passed Attempts', value: passedQuizAttempts },
                      { label: 'Total Attempts', value: totalQuizAttempts },
                      { label: 'Pass Rate', value: `${quizPassRate}%` },
                    ]}
                    onClick={() => setActiveTab('assessments')}
                  />
                  <CircularProgressRing
                    percent={exercisePassRate}
                    label="Coding Labs Pass Rate"
                    sublabel={`${passedExerciseSubs} passed of ${totalExerciseSubs} submissions`}
                    strokeColor="#10B981"
                    tooltipTitle="Interactive Coding Labs"
                    tooltipRows={[
                      { label: 'Passed Labs', value: exerciseStats.completed_exercises },
                      { label: 'Total Submissions', value: totalExerciseSubs },
                      { label: 'Accuracy', value: `${exercisePassRate}%` },
                    ]}
                    onClick={() => setActiveTab('assessments')}
                  />
                </div>
              </div>
            </div>
          )}

          {/* ==========================================
              TAB 2: MY COURSES (BOLD ICONS + COMPACT SIMPLE BUTTONS)
              ========================================== */}
          {activeTab === 'courses' && (
            <div className="space-y-5">
              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 dash-float-panel">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={courseSearch}
                    onChange={(e) => setCourseSearch(e.target.value)}
                    placeholder="Filter your enrolled courses..."
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={courseStatusFilter}
                    onChange={(e) => setCourseStatusFilter(e.target.value)}
                    className="px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="all">All ({enrollments.length})</option>
                    <option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option>
                    <option value="not_started">Not Started</option>
                  </select>
                  <Link
                    to="/courses"
                    className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition"
                  >
                    <Compass className="w-3.5 h-3.5 text-yellow-400" />
                    Explore Catalog
                  </Link>
                </div>
              </div>

              {filteredEnrollments.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
                  <BookOpen className="w-10 h-10 text-blue-600 dark:text-yellow-400 mx-auto" />
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    No matching enrolled courses
                  </h3>
                  <p className="text-xs text-slate-500">
                    Switch filters or browse all available tracks in the catalog.
                  </p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredEnrollments.map((item) => {
                    const pct = Number(item.progress_percent || 0);
                    const isDone = pct === 100;
                    return (
                      <div
                        key={item.enrollment_id}
                        className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-5 flex flex-col justify-between space-y-5 dash-float-card"
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <CourseBrandIcon
                              categoryName={item.category_name}
                              title={item.title}
                              size="md"
                            />
                            <div className="flex items-center gap-1.5">
                              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                                {item.difficulty}
                              </span>
                              <span
                                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                                  isDone
                                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                                    : 'bg-blue-50 dark:bg-blue-950/60 border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300'
                                }`}
                              >
                                {isDone ? 'Completed' : pct > 0 ? 'In Progress' : 'Not Started'}
                              </span>
                            </div>
                          </div>

                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wide text-blue-600 dark:text-yellow-400">
                              {item.category_name}
                            </p>
                            <h3 className="text-base font-extrabold text-slate-900 dark:text-white line-clamp-2 mt-0.5">
                              {item.title}
                            </h3>
                            <p className="text-xs text-slate-500 mt-1">
                              Instructor: {item.instructor_name}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
                          <div className="space-y-1.5">
                            <div className="flex justify-between text-xs font-semibold">
                              <span className="text-slate-500 dark:text-slate-400">
                                {item.completed_lessons} / {item.total_lessons} lessons
                              </span>
                              <span
                                className={`font-bold ${
                                  isDone
                                    ? 'text-emerald-600 dark:text-emerald-400'
                                    : 'text-blue-600 dark:text-yellow-400'
                                }`}
                              >
                                {pct}%
                              </span>
                            </div>
                            <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-300 ${
                                  isDone ? 'bg-emerald-500' : 'bg-blue-600'
                                }`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>

                          {/* Compact, Simple Action Button */}
                          <div className="flex items-center justify-end">
                            <Link
                              to={`/courses/${item.course_id}`}
                              className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition"
                            >
                              <Play className="w-3 h-3 fill-current" />
                              <span>{isDone ? 'Review Course' : 'Continue'}</span>
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ==========================================
              TAB 3: QUIZZES & CODING LABS
              ========================================== */}
          {activeTab === 'assessments' && (
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Recent Quiz Attempts */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden dash-float-panel">
                <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ClipboardList className="w-4 h-4 text-blue-600 dark:text-yellow-400" />
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                      Recent Quiz Attempts
                    </h2>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                    {quizStats.attempts.length} total
                  </span>
                </div>

                {quizStats.attempts.length === 0 ? (
                  <div className="p-10 text-center text-xs text-slate-500">
                    No quiz attempts recorded yet. Open an enrolled course to take an exam.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {quizStats.attempts.map((att) => (
                      <div
                        key={att.id}
                        className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-blue-50/40 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {att.passed ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          ) : (
                            <XCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400 shrink-0" />
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                              {att.quiz_title}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {att.course_title} • {new Date(att.submitted_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          <span
                            className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                              att.passed
                                ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                                : 'bg-yellow-50 dark:bg-yellow-400/20 border-yellow-300 text-slate-900 dark:text-yellow-300'
                            }`}
                          >
                            {att.score}%
                          </span>
                          <Link
                            to={`/quizzes/${att.quiz_id}`}
                            className="text-xs font-bold text-blue-600 dark:text-yellow-400 hover:underline"
                          >
                            Open →
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Exercise Submissions */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden dash-float-panel">
                <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-blue-600 dark:text-yellow-400" />
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                      Recent Exercise Submissions
                    </h2>
                  </div>
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-yellow-100 dark:bg-yellow-400/20 text-slate-900 dark:text-yellow-300">
                    {exerciseStats.submissions.length} total
                  </span>
                </div>

                {exerciseStats.submissions.length === 0 ? (
                  <div className="p-10 text-center text-xs text-slate-500">
                    No coding exercises submitted yet. Practice inside any lesson or course.
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {exerciseStats.submissions.map((sub) => (
                      <div
                        key={sub.id}
                        className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-blue-50/40 dark:hover:bg-slate-800/40 transition-colors"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {sub.status === 'passed' ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          ) : (
                            <XCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400 shrink-0" />
                          )}
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                              {sub.exercise_title}
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                              {sub.course_title} • {new Date(sub.submitted_at).toLocaleDateString()}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2.5 shrink-0">
                          <span
                            className={`text-xs font-bold uppercase px-2.5 py-0.5 rounded-full border ${
                              sub.status === 'passed'
                                ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                                : 'bg-yellow-50 dark:bg-yellow-400/20 border-yellow-300 text-slate-900 dark:text-yellow-300'
                            }`}
                          >
                            {sub.status}
                          </span>
                          <Link
                            to={`/exercises/${sub.exercise_id}`}
                            className="text-xs font-bold text-blue-600 dark:text-yellow-400 hover:underline"
                          >
                            Open →
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==========================================
              TAB 4: CERTIFICATES
              ========================================== */}
          {activeTab === 'certificates' && (
            <div className="space-y-4">
              {certificates.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3 dash-float-panel">
                  <Award className="w-11 h-11 text-blue-600 dark:text-yellow-400 mx-auto" />
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                    No certificates earned yet
                  </h2>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Complete all lessons and pass the exams in any enrolled course to unlock your
                    printable QR-verified diploma.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('courses')}
                    className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer"
                  >
                    Go to My Courses
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {certificates.map((cert) => (
                    <div
                      key={cert.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-5 flex flex-col justify-between space-y-4 dash-float-card"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <CourseBrandIcon
                            categoryName={cert.category_name}
                            title={cert.course_title}
                            size="md"
                          />
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="w-3 h-3" />
                            Verified
                          </span>
                        </div>

                        <div className="space-y-1">
                          <span className="inline-block text-[11px] font-mono font-bold text-blue-700 dark:text-yellow-300 bg-blue-50 dark:bg-blue-950 px-2.5 py-0.5 rounded-lg">
                            {cert.certificate_code}
                          </span>
                          <h3 className="text-base font-extrabold text-slate-900 dark:text-white pt-1">
                            {cert.course_title}
                          </h3>
                          <p className="text-xs text-slate-500">
                            {cert.category_name} • Instructor: {cert.instructor_name}
                          </p>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-slate-400">
                          Issued {new Date(cert.issued_at).toLocaleDateString()}
                        </span>
                        <Link
                          to={`/verify/${cert.certificate_code}`}
                          className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition"
                        >
                          <span>View Diploma</span>
                          <ExternalLink className="w-3.5 h-3.5 text-yellow-400" />
                        </Link>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==========================================
              TAB 5: LEARNING ANALYTICS (INTERACTIVE BAR & CIRCULAR CHARTS)
              ========================================== */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="grid lg:grid-cols-12 gap-6">
                {/* Interactive Course Completion Donut */}
                <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-5 dash-float-panel">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                      Course Status Breakdown
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Hover any ring slice for details or click to filter courses
                    </p>
                  </div>

                  <div className="relative flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700">
                    {activeHoveredDonut && (
                      <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full z-30 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl px-3.5 py-2.5 min-w-44 pointer-events-none">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${activeHoveredDonut.dotClass}`}
                          />
                          <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                            {activeHoveredDonut.label}
                          </p>
                        </div>
                        <p className="text-xs font-bold text-blue-600 dark:text-yellow-400">
                          {activeHoveredDonut.count} courses ({activeHoveredDonut.pct}%)
                        </p>
                      </div>
                    )}

                    <div className="relative w-28 h-28 shrink-0">
                      <svg viewBox="0 0 112 112" className="w-full h-full -rotate-90">
                        <circle
                          cx="56"
                          cy="56"
                          r={donutRadius}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="12"
                          className="text-slate-200 dark:text-slate-700"
                        />
                        {hasEnrolled &&
                          courseSegments.map((seg) => {
                            if (seg.arc <= 0) return null;
                            const isSegHovered = hoveredDonutKey === seg.key;
                            const isDimmed = hoveredDonutKey && !isSegHovered;
                            return (
                              <circle
                                key={seg.key}
                                cx="56"
                                cy="56"
                                r={donutRadius}
                                fill="none"
                                stroke={seg.color}
                                strokeWidth={isSegHovered ? '15' : '12'}
                                strokeDasharray={`${seg.arc} ${donutCircumference}`}
                                strokeDashoffset={seg.offset}
                                onMouseEnter={() => setHoveredDonutKey(seg.key)}
                                onMouseLeave={() => setHoveredDonutKey(null)}
                                onClick={() => handleJumpToCoursesByStatus(seg.key)}
                                className={`cursor-pointer transition-all duration-200 ${
                                  isDimmed ? 'opacity-35' : 'opacity-100'
                                }`}
                              />
                            );
                          })}
                      </svg>
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-2">
                        <span className="text-lg font-extrabold text-slate-900 dark:text-white leading-tight">
                          {activeHoveredDonut ? `${activeHoveredDonut.pct}%` : `${avgProgress}%`}
                        </span>
                        <span className="text-[10px] font-bold uppercase text-slate-500 truncate max-w-full">
                          {activeHoveredDonut ? activeHoveredDonut.label : 'Average'}
                        </span>
                      </div>
                    </div>

                    <div className="flex-1 w-full space-y-1.5 text-xs">
                      {courseSegments.map((seg) => {
                        const isSegHovered = hoveredDonutKey === seg.key;
                        return (
                          <button
                            key={seg.key}
                            type="button"
                            onMouseEnter={() => setHoveredDonutKey(seg.key)}
                            onMouseLeave={() => setHoveredDonutKey(null)}
                            onClick={() => handleJumpToCoursesByStatus(seg.key)}
                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg transition cursor-pointer ${
                              isSegHovered
                                ? 'bg-white dark:bg-slate-900 shadow-xs ring-1 ring-blue-500/40'
                                : 'hover:bg-white/70 dark:hover:bg-slate-900/60'
                            }`}
                          >
                            <span className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
                              <span className={`w-2.5 h-2.5 rounded-full ${seg.dotClass}`} />
                              {seg.label}
                            </span>
                            <span className="font-extrabold text-slate-900 dark:text-white">
                              {seg.count} ({seg.pct}%)
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <CircularProgressRing
                    percent={
                      totalLessonsAcrossEnrolled > 0
                        ? Math.round((completedLessonsTotal / totalLessonsAcrossEnrolled) * 100)
                        : 0
                    }
                    label="Overall Lesson Progress"
                    sublabel={`${completedLessonsTotal} of ${totalLessonsAcrossEnrolled} enrolled lessons`}
                    strokeColor="#2563EB"
                    tooltipTitle="Lesson Completion"
                    tooltipRows={[
                      { label: 'Completed', value: completedLessonsTotal },
                      { label: 'Total Lessons', value: totalLessonsAcrossEnrolled },
                    ]}
                    onClick={() => setActiveTab('courses')}
                  />
                </div>

                {/* Detailed Per-Course Progress Bars */}
                <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-4 dash-float-panel">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                      Progress by Course
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Live breakdown across all enrolled coding tracks
                    </p>
                  </div>

                  {enrollments.length === 0 ? (
                    <p className="text-xs text-slate-500 py-10 text-center">
                      No enrolled courses yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {enrollments.map((item) => {
                        const pct = Number(item.progress_percent || 0);
                        const isDone = pct === 100;
                        return (
                          <div
                            key={item.enrollment_id}
                            className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 flex items-center gap-3.5 dash-float-card"
                          >
                            <CourseBrandIcon
                              categoryName={item.category_name}
                              title={item.title}
                              size="sm"
                            />
                            <div className="flex-1 min-w-0 space-y-1.5">
                              <div className="flex items-center justify-between text-xs font-semibold gap-2">
                                <span className="text-slate-900 dark:text-white truncate">
                                  {item.title}
                                </span>
                                <span className="text-slate-500 shrink-0">
                                  {item.completed_lessons}/{item.total_lessons} •{' '}
                                  <strong
                                    className={
                                      isDone
                                        ? 'text-emerald-600 dark:text-emerald-400'
                                        : 'text-blue-600 dark:text-yellow-400'
                                    }
                                  >
                                    {pct}%
                                  </strong>
                                </span>
                              </div>
                              <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${
                                    isDone ? 'bg-emerald-500' : 'bg-blue-600'
                                  }`}
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==========================================
              TAB 6: CODE PLAYGROUND (LIVE SANDBOX)
              ========================================== */}
          {activeTab === 'playground' && (
            <div className="space-y-4">
              <CodeEditor
                title="AB Education — Personal Code Playground"
                initialHtml={`<div class="card">\n  <h2>Hello, ${firstName}!</h2>\n  <p>Edit HTML, CSS, and JavaScript and click Run Code.</p>\n</div>`}
                initialCss={`.card {\n  padding: 20px;\n  border-radius: 14px;\n  border: 2px solid #2563EB;\n  background: #EFF6FF;\n}\nh2 { color: #1E3A8A; margin: 0 0 8px; }`}
                initialJs={`console.log('Welcome to AB Education Playground!');`}
                height="420px"
              />
            </div>
          )}

          {/* ==========================================
              TAB 7: ACCOUNT SETTINGS
              ========================================== */}
          {activeTab === 'settings' && (
            <AccountSettingsPanel
              showSandboxPrefs
              notificationOptions={STUDENT_NOTIF_OPTIONS}
            />
          )}
        </>
      )}

      {/* Personalized Gemini AI Study Guide Drawer */}
      <AiAssistantDrawer
        isOpen={aiGuideOpen}
        onClose={() => setAiGuideOpen(false)}
        title="AI Study Guide"
        subtitle="Personalized to your AB Education progress"
        badgeText="Gemini AI"
        endpoint="/ai/study-guide"
        quickPrompts={[
          'What should I study next?',
          'Review my quiz weak areas',
          'Create a 7-day study plan',
          'Give me a quick coding challenge',
        ]}
        welcomeMessage={`Welcome back, ${firstName}! I can see your enrolled courses, completed lessons, and recent quiz results. Ask me what to study next, how to prepare for an exam, or any coding question!`}
      />
    </DashboardLayout>
  );
}