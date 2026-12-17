import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Layers,
  Users,
  BookOpen,
  BarChart3,
  PlusCircle,
  Trash2,
  Settings,
  Globe,
  FileEdit,
  X,
  AlertCircle,
  CheckCircle2,
  TrendingUp,
  Award,
  Search,
  ExternalLink,
  ArrowRight,
  Terminal,
  ClipboardList,
  GraduationCap,
  Sparkles,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../components/DashboardLayout';
import RefreshButton from '../../components/RefreshButton';
import FileUploadButton from '../../components/FileUploadButton';
import AccountSettingsPanel from '../../components/AccountSettingsPanel';
import CourseBrandIcon from '../../components/CourseBrandIcon';
import AiAssistantDrawer from '../../components/AiAssistantDrawer';

const INSTRUCTOR_NOTIF_OPTIONS = [
  {
    key: 'instNewEnrollments',
    title: 'New enrollments',
    desc: 'Alert when a student joins your course',
    defaultValue: true,
  },
  {
    key: 'instLearnerQuestions',
    title: 'Learner questions',
    desc: 'Notify on new course or lesson inquiries',
    defaultValue: true,
  },
  {
    key: 'instQuizSubmissions',
    title: 'Quiz submissions',
    desc: 'Notify when student assessments or labs are submitted',
    defaultValue: true,
  },
  {
    key: 'instCourseReviews',
    title: 'Course reviews',
    desc: 'Admin approval or feedback on pending courses',
    defaultValue: false,
  },
];

const INITIAL_COURSE_FORM = {
  category_id: '',
  title: '',
  description: '',
  objectives: '',
  thumbnail_url: '',
  difficulty: 'Beginner',
  estimated_duration: '',
  status: 'draft',
};

function StudentAvatar({ name, avatarUrl, size = 'md' }) {
  const [failedUrl, setFailedUrl] = useState(null);

  const initials = (name || 'ST')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const sizeClass = size === 'sm' ? 'w-8 h-8 text-[11px]' : 'w-10 h-10 text-xs';
  const showImage = Boolean(avatarUrl && failedUrl !== avatarUrl);

  if (showImage) {
    return (
      <img
        src={avatarUrl}
        alt={name || 'Student'}
        referrerPolicy="no-referrer"
        onError={() => setFailedUrl(avatarUrl)}
        className={`${sizeClass} rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full bg-[#e0e9f8] dark:bg-blue-950 border border-[#c5d7f2] dark:border-blue-800 text-[#122652] dark:text-yellow-300 font-bold flex items-center justify-center shrink-0`}
    >
      {initials}
    </div>
  );
}

async function fetchInstructorWorkspace(range = 'all', forceFresh = false) {
  const baseParams = forceFresh ? { _t: new Date().getTime() } : {};
  const [coursesRes, catRes, studentsRes, analyticsRes] = await Promise.all([
    api.get('/courses/my-courses', { params: baseParams }),
    api.get('/categories', { params: baseParams }),
    api
      .get('/courses/instructor/students', { params: baseParams })
      .catch(() => ({ data: { students: [] } })),
    api
      .get('/courses/instructor/analytics', { params: { ...baseParams, range } })
      .catch(() => ({ data: null })),
  ]);

  return {
    courses: coursesRes.data.courses || [],
    categories: catRes.data.categories || [],
    students: studentsRes.data.students || [],
    analytics: analyticsRes.data || null,
  };
}

export default function InstructorDashboard() {
  const { user } = useAuth();
  const refreshTimerRef = useRef(null);

  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [justRefreshed, setJustRefreshed] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [aiOpen, setAiOpen] = useState(false);

  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [students, setStudents] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [analyticsRange, setAnalyticsRange] = useState('all');

  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [showModal, setShowModal] = useState(false);
  const [modalFeedback, setModalFeedback] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState({ ...INITIAL_COURSE_FORM });
  const [submitting, setSubmitting] = useState(false);

  // Filters
  const [courseSearch, setCourseSearch] = useState('');
  const [courseStatusFilter, setCourseStatusFilter] = useState('all');
  const [studentSearch, setStudentSearch] = useState('');
  const [studentCourseFilter, setStudentCourseFilter] = useState('all');
  const [studentStatusFilter, setStudentStatusFilter] = useState('all');

  // Interactive Chart Hover States
  const [hoveredTrendIdx, setHoveredTrendIdx] = useState(null);
  const [hoveredCompletionKey, setHoveredCompletionKey] = useState(null);
  const [hoveredCourseBarId, setHoveredCourseBarId] = useState(null);

  const applyWorkspacePayload = (payload) => {
    setCourses(payload.courses);
    setCategories(payload.categories);
    setStudents(payload.students);
    setAnalytics(payload.analytics);
    setLastSyncedAt(new Date());
    if (payload.categories.length > 0) {
      setFormData((prev) =>
        prev.category_id ? prev : { ...prev, category_id: String(payload.categories[0].id) }
      );
    }
  };

  useEffect(() => {
    let isMounted = true;

    const loadInitial = async () => {
      try {
        const payload = await fetchInstructorWorkspace('all', false);
        if (!isMounted) return;
        applyWorkspacePayload(payload);
      } catch {
        if (isMounted) {
          setFeedback({ type: 'error', text: 'Failed to load instructor workspace.' });
        }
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

  const handleRefresh = async (overrideRange) => {
    if (refreshing) return;
    const targetRange = typeof overrideRange === 'string' ? overrideRange : analyticsRange;
    setRefreshing(true);
    setJustRefreshed(false);
    try {
      const [payload] = await Promise.all([
        fetchInstructorWorkspace(targetRange, true),
        new Promise((resolve) => window.setTimeout(resolve, 450)),
      ]);
      applyWorkspacePayload(payload);
      setJustRefreshed(true);
      if (refreshTimerRef.current) window.clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = window.setTimeout(() => setJustRefreshed(false), 2000);
    } catch {
      setFeedback({ type: 'error', text: 'Failed to refresh workspace data.' });
    } finally {
      setRefreshing(false);
    }
  };

  const handleRangeChange = async (nextRange) => {
    setAnalyticsRange(nextRange);
    await handleRefresh(nextRange);
  };

  const handleOpenModal = () => {
    setModalFeedback({ type: '', text: '' });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setModalFeedback({ type: '', text: '' });
    setShowModal(false);
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ type: '', text: '' });
    setModalFeedback({ type: '', text: '' });

    try {
      await api.post('/courses', {
        ...formData,
        category_id: Number(formData.category_id),
      });
      setShowModal(false);
      setFormData({
        ...INITIAL_COURSE_FORM,
        category_id: categories[0] ? String(categories[0].id) : '',
      });
      setFeedback({ type: 'success', text: 'Course created successfully!' });
      await handleRefresh();
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.msg ||
        'Failed to create course.';
      setModalFeedback({ type: 'error', text: msg });
      setFeedback({ type: 'error', text: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (course) => {
    const newStatus = course.status === 'published' ? 'draft' : 'published';
    try {
      await api.put(`/courses/${course.id}`, { status: newStatus });
      setFeedback({ type: 'success', text: `"${course.title}" marked as ${newStatus}.` });
      await handleRefresh();
    } catch {
      setFeedback({ type: 'error', text: 'Failed to update course status.' });
    }
  };

  const handleDeleteCourse = async (courseId, title) => {
    if (!window.confirm(`Delete "${title}"? All its modules and lessons will be removed.`)) {
      return;
    }
    try {
      await api.delete(`/courses/${courseId}`);
      setFeedback({ type: 'success', text: `Deleted "${title}" successfully.` });
      await handleRefresh();
    } catch {
      setFeedback({ type: 'error', text: 'Failed to delete course.' });
    }
  };

  // ==========================================
  // DERIVED METRICS & CHART DATA
  // ==========================================
  const summary = analytics?.summary || {
    total_courses: courses.length,
    published_courses: courses.filter((c) => c.status === 'published').length,
    draft_courses: courses.filter((c) => c.status !== 'published').length,
    total_lessons: courses.reduce((s, c) => s + Number(c.lesson_count || 0), 0),
    total_exercises: courses.reduce((s, c) => s + Number(c.exercise_count || 0), 0),
    total_quizzes: courses.reduce((s, c) => s + Number(c.quiz_count || 0), 0),
    total_enrollments: students.length,
    unique_learners: new Set(students.map((s) => s.student_id)).size,
    completed_enrollments: students.filter((s) => s.status === 'completed').length,
    in_progress_enrollments: students.filter((s) => s.status === 'in_progress').length,
    not_started_enrollments: students.filter((s) => s.status === 'not_started').length,
    avg_progress:
      students.length > 0
        ? Math.round(
            students.reduce((s, st) => s + Number(st.progress_percent || 0), 0) / students.length
          )
        : 0,
    completion_rate:
      students.length > 0
        ? Math.round(
            (students.filter((s) => s.status === 'completed').length / students.length) * 100
          )
        : 0,
    certificates_issued: 0,
  };

  const monthlyTrend = analytics?.monthlyTrend || [];
  const coursePerformance = analytics?.coursePerformance || [];
  const recentActivity = analytics?.recentActivity || [];

  // Live Context Summary for Instructor AI Teaching Assistant
  const instructorCourseSummary = courses
    .slice(0, 12)
    .map(
      (c) =>
        `- ${c.title} (${c.category_name}, ${c.difficulty}, ${c.status}): ${c.lesson_count || 0} lessons, ${c.exercise_count || 0} labs, ${c.quiz_count || 0} exams, ${c.student_count || 0} enrolled`
    )
    .join('\n');

  // Interactive Enrollment Trend SVG Geometry
  const rawMaxTrend = Math.max(4, ...monthlyTrend.map((m) => m.enrollments));
  const trendMax = Math.ceil(rawMaxTrend / 4) * 4;
  const trendYTicks = [trendMax, (trendMax * 3) / 4, trendMax / 2, trendMax / 4, 0];

  const svgWidth = 560;
  const svgHeight = 200;
  const padX = 28;
  const padY = 16;
  const plotW = svgWidth - padX * 2;
  const plotH = svgHeight - padY * 2;

  const trendPoints = monthlyTrend.map((item, idx) => {
    const x =
      monthlyTrend.length > 1
        ? padX + (idx / (monthlyTrend.length - 1)) * plotW
        : svgWidth / 2;
    const y = padY + plotH - (item.enrollments / trendMax) * plotH;
    return { ...item, x, y, idx };
  });

  const trendLinePath = trendPoints
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`)
    .join(' ');
  const trendAreaPath =
    trendPoints.length > 1
      ? `${trendLinePath} L ${trendPoints[trendPoints.length - 1].x} ${padY + plotH} L ${trendPoints[0].x} ${padY + plotH} Z`
      : '';

  // Interactive Completion Breakdown Donut Chart
  const totalForDonut = Math.max(
    1,
    summary.completed_enrollments +
      summary.in_progress_enrollments +
      summary.not_started_enrollments
  );
  const hasAnyEnrollment = summary.total_enrollments > 0;
  const donutRadius = 50;
  const donutCircumference = 2 * Math.PI * donutRadius;

  const completedPct = hasAnyEnrollment
    ? Math.round((summary.completed_enrollments / totalForDonut) * 100)
    : 0;
  const inProgressPct = hasAnyEnrollment
    ? Math.round((summary.in_progress_enrollments / totalForDonut) * 100)
    : 0;
  const notStartedPct = hasAnyEnrollment ? Math.max(0, 100 - completedPct - inProgressPct) : 0;

  const completedArc = (completedPct / 100) * donutCircumference;
  const inProgressArc = (inProgressPct / 100) * donutCircumference;
  const notStartedArc = (notStartedPct / 100) * donutCircumference;

  const completionSegments = [
    {
      key: 'completed',
      label: 'Completed',
      count: summary.completed_enrollments,
      pct: completedPct,
      color: '#10B981',
      dotClass: 'bg-emerald-500',
      arc: completedArc,
      offset: 0,
    },
    {
      key: 'in_progress',
      label: 'In Progress',
      count: summary.in_progress_enrollments,
      pct: inProgressPct,
      color: '#2563EB',
      dotClass: 'bg-blue-600',
      arc: inProgressArc,
      offset: -completedArc,
    },
    {
      key: 'not_started',
      label: 'Not Started',
      count: summary.not_started_enrollments,
      pct: notStartedPct,
      color: '#FACC15',
      dotClass: 'bg-yellow-400',
      arc: notStartedArc,
      offset: -(completedArc + inProgressArc),
    },
  ];

  const activeHoveredCompletion =
    completionSegments.find((seg) => seg.key === hoveredCompletionKey) || null;

  const maxCourseStudents = Math.max(1, ...coursePerformance.map((c) => c.student_count));

  // Filtered Views
  const filteredCourses = courses.filter((c) => {
    const matchesStatus = courseStatusFilter === 'all' || c.status === courseStatusFilter;
    const q = courseSearch.trim().toLowerCase();
    const matchesQ =
      !q ||
      c.title.toLowerCase().includes(q) ||
      (c.category_name || '').toLowerCase().includes(q);
    return matchesStatus && matchesQ;
  });

  const filteredStudents = students.filter((st) => {
    const matchesCourse =
      studentCourseFilter === 'all' || String(st.course_id) === String(studentCourseFilter);
    const matchesStatus = studentStatusFilter === 'all' || st.status === studentStatusFilter;
    const q = studentSearch.trim().toLowerCase();
    const matchesQ =
      !q ||
      st.student_name.toLowerCase().includes(q) ||
      st.student_email.toLowerCase().includes(q) ||
      st.course_title.toLowerCase().includes(q);
    return matchesCourse && matchesStatus && matchesQ;
  });

  const handleJumpToStudentsByStatus = (statusKey) => {
    setStudentStatusFilter(statusKey);
    setActiveTab('students');
  };

  // Sidebar Menu Sections
  const sidebarSections = [
    {
      title: 'Teaching',
      items: [
        { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'courses', label: 'My Courses', icon: BookOpen, badge: courses.length || null },
        { id: 'content', label: 'Content Manager', icon: Layers },
        { id: 'students', label: 'Enrolled Students', icon: Users, badge: students.length || null },
        { id: 'analytics', label: 'Learning Analytics', icon: BarChart3 },
      ],
    },
    {
      title: 'Account',
      items: [{ id: 'settings', label: 'Account Settings', icon: Settings }],
    },
  ];

  const tabMetaMap = {
    overview: {
      title: 'Instructor Dashboard',
      subtitle: `Welcome back, ${user?.full_name || 'Instructor'}! Live teaching metrics directly from MySQL.`,
    },
    courses: {
      title: 'My Courses',
      subtitle: 'Create, publish, and organize your interactive coding courses.',
    },
    content: {
      title: 'Content Manager',
      subtitle:
        'Jump directly into any course curriculum to build modules, lessons, labs, and exams.',
    },
    students: {
      title: 'Enrolled Students',
      subtitle: 'Track real learner enrollments, lesson completion, and course progress.',
    },
    analytics: {
      title: 'Learning Analytics',
      subtitle: 'Real-time student engagement, enrollment trends, and completion outcomes.',
    },
    settings: {
      title: 'Account Settings',
      subtitle:
        'Manage your instructor profile, security password, notifications, and code sandbox.',
    },
  };

  const currentMeta = tabMetaMap[activeTab] || tabMetaMap.overview;

  const headerActions = (
    <>
      {activeTab === 'analytics' && (
        <select
          value={analyticsRange}
          onChange={(e) => handleRangeChange(e.target.value)}
          aria-label="Analytics date range"
          className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
        >
          <option value="all">All Time</option>
          <option value="90d">Last 90 Days</option>
          <option value="30d">Last 30 Days</option>
        </select>
      )}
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
        onClick={() => handleRefresh()}
        loading={refreshing}
        justRefreshed={justRefreshed}
      />
      <button
        type="button"
        onClick={() => setAiOpen(true)}
        className="inline-flex items-center gap-1.5 bg-amber-100 hover:bg-amber-200/90 dark:bg-yellow-400/15 dark:hover:bg-yellow-400/25 border border-amber-300/80 dark:border-yellow-500/35 text-amber-950 dark:text-yellow-300 font-bold text-xs px-3.5 py-2 rounded-xl transition cursor-pointer"
      >
        <Sparkles className="w-3.5 h-3.5 text-amber-700 dark:text-yellow-400" />
        AI Assistant
      </button>
      {(activeTab === 'overview' || activeTab === 'courses' || activeTab === 'content') && (
        <button
          type="button"
          onClick={handleOpenModal}
          className="inline-flex items-center gap-1.5 bg-[#1e40af] hover:bg-blue-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition cursor-pointer"
        >
          <PlusCircle className="w-3.5 h-3.5 text-yellow-400" />
          Add Course
        </button>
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
      roleBadgeText="Verified Instructor"
    >
      {/* Global Feedback Banner */}
      {feedback.text && (
        <div
          className={`flex items-center justify-between gap-2 text-sm px-4 py-3 rounded-xl border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
              : 'bg-yellow-50 dark:bg-yellow-400/15 border-yellow-400 text-slate-900 dark:text-yellow-200'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-yellow-600 dark:text-yellow-400" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button
            type="button"
            onClick={() => setFeedback({ type: '', text: '' })}
            className="cursor-pointer opacity-70 hover:opacity-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {loading && activeTab !== 'settings' ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-12 text-center text-sm text-slate-500">
          Loading instructor workspace...
        </div>
      ) : (
        <>
          {/* ==========================================
              TAB 1: INSTRUCTOR OVERVIEW
              ========================================== */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Clean Borderless White KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  {
                    label: 'Published / Total Courses',
                    value: `${summary.published_courses}/${summary.total_courses}`,
                    icon: BookOpen,
                    onClick: () => setActiveTab('courses'),
                  },
                  {
                    label: `Unique Learners (${summary.total_enrollments} Enrollments)`,
                    value: summary.unique_learners,
                    icon: Users,
                    onClick: () => setActiveTab('students'),
                  },
                  {
                    label: 'Avg. Course Progress',
                    value: `${summary.avg_progress}%`,
                    icon: TrendingUp,
                    onClick: () => setActiveTab('analytics'),
                  },
                  {
                    label: `Completion Rate (${summary.completed_enrollments} Done)`,
                    value: `${summary.completion_rate}%`,
                    icon: Award,
                    onClick: () => setActiveTab('analytics'),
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
                      <div className="w-11 h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 text-[#1e40af] dark:text-yellow-400 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Row 2: Recent Learner Activity + Quick Actions (with AI Co-Pilot) */}
              <div className="grid lg:grid-cols-12 gap-6">
                {/* Recent Learner Activity */}
                <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-4 dash-float-panel">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                      Recent Learner Activity
                    </h2>
                    <button
                      type="button"
                      onClick={() => setActiveTab('students')}
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-yellow-400 hover:underline cursor-pointer"
                    >
                      View All Students
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {recentActivity.length === 0 ? (
                    <div className="py-12 text-center space-y-2">
                      <GraduationCap className="w-9 h-9 text-slate-300 dark:text-slate-600 mx-auto" />
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        No student enrollments recorded yet. Publish a course to start attracting
                        learners!
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {recentActivity.map((act) => {
                        const isPositive =
                          act.type === 'completed' || act.type === 'quiz_passed';
                        return (
                          <div
                            key={act.id}
                            className="py-3 flex items-center justify-between gap-3 first:pt-0 last:pb-0"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <StudentAvatar
                                name={act.student_name}
                                avatarUrl={act.student_avatar}
                                size="sm"
                              />
                              <div className="min-w-0">
                                <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                                  {act.student_name}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                  {act.course_title}
                                </p>
                              </div>
                            </div>

                            <div className="text-right shrink-0 space-y-0.5">
                              <span
                                className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                                  isPositive
                                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                                    : 'bg-[#e0e9f8] dark:bg-blue-950/60 border-[#c5d7f2] dark:border-blue-800 text-[#122652] dark:text-blue-300'
                                }`}
                              >
                                {act.badge}
                              </span>
                              <p className="text-[10px] text-slate-400">
                                {new Date(act.created_at).toLocaleDateString('en-US', {
                                  month: 'short',
                                  day: 'numeric',
                                })}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Quick Actions Grid + Instructor AI Launcher */}
                <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 flex flex-col justify-between gap-4 dash-float-panel">
                  <div className="space-y-4">
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                      Quick Actions
                    </h2>

                    <div className="grid grid-cols-2 gap-3">
                      {[
                        {
                          label: 'Manage Courses',
                          icon: BookOpen,
                          iconStyle:
                            'bg-[#e0e9f8] dark:bg-blue-950 text-[#122652] dark:text-blue-300',
                          onClick: () => setActiveTab('courses'),
                        },
                        {
                          label: 'View Analytics',
                          icon: BarChart3,
                          iconStyle:
                            'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400',
                          onClick: () => setActiveTab('analytics'),
                        },
                        {
                          label: 'Content Manager',
                          icon: Layers,
                          iconStyle:
                            'bg-amber-50 dark:bg-yellow-400/15 text-amber-700 dark:text-yellow-400',
                          onClick: () => setActiveTab('content'),
                        },
                        {
                          label: 'Add Course',
                          icon: PlusCircle,
                          iconStyle:
                            'bg-[#e0e9f8] dark:bg-blue-950 text-[#1e40af] dark:text-yellow-400',
                          onClick: handleOpenModal,
                        },
                      ].map((action) => {
                        const Icon = action.icon;
                        return (
                          <button
                            key={action.label}
                            type="button"
                            onClick={action.onClick}
                            className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 flex flex-col items-center justify-center text-center gap-2.5 dash-float-card cursor-pointer"
                          >
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center ${action.iconStyle}`}
                            >
                              <Icon className="w-5 h-5" />
                            </div>
                            <span className="text-xs font-bold text-slate-800 dark:text-slate-100">
                              {action.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Compact Instructor AI Co-Pilot Card */}
                  <button
                    type="button"
                    onClick={() => setAiOpen(true)}
                    className="w-full p-3.5 rounded-2xl bg-[#e0e9f8]/70 hover:bg-[#e0e9f8] dark:bg-slate-800/80 dark:hover:bg-slate-800 border border-[#c5d7f2] dark:border-slate-700 flex items-center justify-between gap-3 text-left transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-yellow-400/15 text-amber-800 dark:text-yellow-400 flex items-center justify-center shrink-0">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-[#122652] dark:text-white truncate">
                          AI Teaching Assistant
                        </p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                          Draft lessons, coding labs &amp; quiz ideas
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#1e40af] dark:text-yellow-400 shrink-0" />
                  </button>
                </div>
              </div>

              {/* Row 3: Quick Course Performance Snapshot */}
              {courses.length > 0 && (
                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-4 dash-float-panel">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                        Your Active Courses ({courses.length})
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Quick access to curriculum builder and student enrollment counts
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('courses')}
                      className="text-xs font-bold text-blue-700 dark:text-yellow-400 hover:underline cursor-pointer"
                    >
                      See All →
                    </button>
                  </div>

                  <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {courses.slice(0, 6).map((course) => (
                      <div
                        key={course.id}
                        className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 flex flex-col justify-between gap-4 dash-float-card"
                      >
                        <div className="flex items-start gap-3">
                          <CourseBrandIcon
                            categoryName={course.category_name}
                            title={course.title}
                            size="md"
                          />
                          <div className="min-w-0 flex-1">
                            <span
                              className={`inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded-full border mb-1 ${
                                course.status === 'published'
                                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-amber-50 dark:bg-yellow-400/20 border-amber-300 text-amber-950 dark:text-yellow-300'
                              }`}
                            >
                              {course.status}
                            </span>
                            <h3 className="text-sm font-extrabold text-slate-900 dark:text-white line-clamp-1">
                              {course.title}
                            </h3>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                              {course.lesson_count} lessons • {course.student_count} students
                            </p>
                          </div>
                        </div>

                        <Link
                          to={`/instructor/courses/${course.id}/manage`}
                          className="w-full inline-flex items-center justify-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-[#e0e9f8] dark:hover:bg-slate-800 hover:border-[#b8cdf0] text-slate-700 dark:text-slate-200 hover:text-[#122652] dark:hover:text-yellow-300 text-xs font-bold py-2 rounded-xl transition"
                        >
                          <Settings className="w-3.5 h-3.5" />
                          Manage Curriculum
                        </Link>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ==========================================
              TAB 2: MY COURSES (SOFT MUTED BRAND BUTTONS)
              ========================================== */}
          {activeTab === 'courses' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden dash-float-panel">
              <div className="p-5 border-b border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={courseSearch}
                    onChange={(e) => setCourseSearch(e.target.value)}
                    placeholder="Search your courses..."
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex items-center gap-2.5">
                  <select
                    value={courseStatusFilter}
                    onChange={(e) => setCourseStatusFilter(e.target.value)}
                    className="px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All statuses ({courses.length})</option>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              {filteredCourses.length === 0 ? (
                <div className="p-12 text-center space-y-3">
                  <Layers className="w-10 h-10 text-blue-600 dark:text-yellow-400 mx-auto" />
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    No matching courses found
                  </h3>
                  <p className="text-xs text-slate-500">
                    Click &quot;Add Course&quot; to publish your next interactive coding track.
                  </p>
                </div>
              ) : (
                <div className="p-5 space-y-3.5">
                  {filteredCourses.map((course) => (
                    <div
                      key={course.id}
                      className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col lg:flex-row lg:items-center justify-between gap-4 dash-float-card"
                    >
                      <div className="flex items-start gap-4 min-w-0">
                        <CourseBrandIcon
                          categoryName={course.category_name}
                          title={course.title}
                          size="lg"
                        />

                        <div className="space-y-1.5 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`text-[11px] font-semibold uppercase px-2.5 py-0.5 rounded-full border ${
                                course.status === 'published'
                                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-amber-50 dark:bg-yellow-400/20 border-amber-300 text-amber-950 dark:text-yellow-300'
                              }`}
                            >
                              {course.status}
                            </span>
                            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#e0e9f8] dark:bg-blue-950 text-[#122652] dark:text-blue-300">
                              {course.category_name}
                            </span>
                            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                              {course.difficulty}
                            </span>
                          </div>

                          <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                            {course.title}
                          </h3>
                          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-2 max-w-2xl">
                            {course.description}
                          </p>
                          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500 pt-0.5">
                            <span>{course.module_count || 0} Modules</span>
                            <span>•</span>
                            <span>{course.lesson_count || 0} Lessons</span>
                            <span>•</span>
                            <span>{course.exercise_count || 0} Labs</span>
                            <span>•</span>
                            <span>{course.quiz_count || 0} Exams</span>
                            <span>•</span>
                            <span className="text-blue-700 dark:text-yellow-400 font-bold">
                              {course.student_count || 0} Students
                            </span>
                            {course.estimated_duration && (
                              <>
                                <span>•</span>
                                <span>{course.estimated_duration}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <Link
                          to={`/instructor/courses/${course.id}/manage`}
                          className="inline-flex items-center gap-1.5 bg-[#e0e9f8] hover:bg-[#1e40af] dark:bg-slate-800 dark:hover:bg-blue-600 text-[#122652] dark:text-yellow-300 hover:text-white border border-[#c5d7f2] dark:border-slate-700 hover:border-transparent text-xs font-bold px-4 py-2 rounded-xl transition"
                        >
                          <Settings className="w-3.5 h-3.5" />
                          Manage Curriculum
                        </Link>

                        <Link
                          to={`/courses/${course.id}`}
                          title="Preview course page"
                          className="inline-flex items-center justify-center bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-500 text-slate-700 dark:text-slate-200 hover:text-blue-700 p-2 rounded-xl transition"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleToggleStatus(course)}
                          className="inline-flex items-center gap-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold px-3.5 py-2 rounded-xl transition cursor-pointer"
                        >
                          {course.status === 'published' ? (
                            <>
                              <FileEdit className="w-3.5 h-3.5 text-amber-500" />
                              Set Draft
                            </>
                          ) : (
                            <>
                              <Globe className="w-3.5 h-3.5 text-blue-700 dark:text-yellow-400" />
                              Publish
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteCourse(course.id, course.title)}
                          className="inline-flex items-center gap-1.5 text-slate-600 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-yellow-300 border border-slate-200 dark:border-slate-700 text-xs font-semibold px-3 py-2 rounded-xl transition cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==========================================
              TAB 3: CONTENT MANAGER (MODULES, LABS & EXAMS LAUNCHPAD)
              ========================================== */}
          {activeTab === 'content' && (
            <div className="space-y-4">
              {courses.length === 0 ? (
                <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
                  <Layers className="w-10 h-10 text-blue-600 dark:text-yellow-400 mx-auto" />
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    Create a course first to start authoring modules, coding labs, and exams.
                  </p>
                </div>
              ) : (
                <div className="grid md:grid-cols-2 gap-5">
                  {courses.map((course) => (
                    <div
                      key={course.id}
                      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-5 space-y-4 dash-float-card"
                    >
                      <div className="flex items-start gap-3.5">
                        <CourseBrandIcon
                          categoryName={course.category_name}
                          title={course.title}
                          size="md"
                        />
                        <div className="min-w-0 flex-1">
                          <h3 className="text-base font-extrabold text-slate-900 dark:text-white truncate">
                            {course.title}
                          </h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {course.category_name} • {course.difficulty}
                          </p>
                        </div>
                        <span
                          className={`text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full border shrink-0 ${
                            course.status === 'published'
                              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                              : 'bg-amber-50 dark:bg-yellow-400/20 border-amber-300 text-amber-950 dark:text-yellow-300'
                          }`}
                        >
                          {course.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-2.5 text-center">
                        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700">
                          <BookOpen className="w-4 h-4 text-blue-700 dark:text-yellow-400 mx-auto mb-1" />
                          <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {course.lesson_count}
                          </p>
                          <p className="text-[10px] font-semibold text-slate-500">Lessons</p>
                        </div>
                        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700">
                          <Terminal className="w-4 h-4 text-blue-700 dark:text-yellow-400 mx-auto mb-1" />
                          <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {course.exercise_count}
                          </p>
                          <p className="text-[10px] font-semibold text-slate-500">Coding Labs</p>
                        </div>
                        <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700">
                          <ClipboardList className="w-4 h-4 text-blue-700 dark:text-yellow-400 mx-auto mb-1" />
                          <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                            {course.quiz_count}
                          </p>
                          <p className="text-[10px] font-semibold text-slate-500">Exams</p>
                        </div>
                      </div>

                      <Link
                        to={`/instructor/courses/${course.id}/manage`}
                        className="w-full inline-flex items-center justify-center gap-2 bg-[#e0e9f8] hover:bg-[#1e40af] dark:bg-slate-800 dark:hover:bg-blue-600 text-[#122652] dark:text-yellow-300 hover:text-white border border-[#c5d7f2] dark:border-slate-700 hover:border-transparent text-xs font-bold py-2.5 rounded-xl transition"
                      >
                        <Settings className="w-3.5 h-3.5" />
                        Open Curriculum, Labs &amp; Exam Builder
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ==========================================
              TAB 4: ENROLLED STUDENTS (SAFE AVATARS + PROGRESS)
              ========================================== */}
          {activeTab === 'students' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden dash-float-panel">
              <div className="p-5 border-b border-slate-200/80 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    value={studentCourseFilter}
                    onChange={(e) => setStudentCourseFilter(e.target.value)}
                    className="px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 md:w-56"
                  >
                    <option value="all">All Courses ({courses.length})</option>
                    {courses.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>

                  <select
                    value={studentStatusFilter}
                    onChange={(e) => setStudentStatusFilter(e.target.value)}
                    className="px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All Statuses</option>
                    <option value="completed">Completed</option>
                    <option value="in_progress">In Progress</option>
                    <option value="not_started">Not Started</option>
                  </select>
                </div>

                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={studentSearch}
                    onChange={(e) => setStudentSearch(e.target.value)}
                    placeholder="Search name, email, or course..."
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {filteredStudents.length === 0 ? (
                <div className="p-12 text-center space-y-2">
                  <Users className="w-10 h-10 text-slate-300 dark:text-slate-600 mx-auto" />
                  <p className="text-sm font-bold text-slate-900 dark:text-white">
                    No matching students found
                  </p>
                  <p className="text-xs text-slate-500">
                    Try adjusting the course or status filters above.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-800/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-700">
                      <tr>
                        <th className="px-5 py-3.5">#</th>
                        <th className="px-5 py-3.5">Student</th>
                        <th className="px-5 py-3.5">Course</th>
                        <th className="px-5 py-3.5">Progress</th>
                        <th className="px-5 py-3.5">Status</th>
                        <th className="px-5 py-3.5">Enrolled / Last Active</th>
                        <th className="px-5 py-3.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredStudents.map((st, idx) => {
                        const isCompleted = st.status === 'completed';
                        const isInProgress = st.status === 'in_progress';
                        return (
                          <tr
                            key={st.id}
                            className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            <td className="px-5 py-3.5 text-xs font-mono text-slate-400">
                              {idx + 1}
                            </td>
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-3">
                                <StudentAvatar
                                  name={st.student_name}
                                  avatarUrl={st.student_avatar}
                                />
                                <div className="min-w-0">
                                  <p className="font-bold text-slate-900 dark:text-white truncate">
                                    {st.student_name}
                                  </p>
                                  <p className="text-xs text-slate-500 truncate">
                                    {st.student_email}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-2.5">
                                <CourseBrandIcon
                                  categoryName={st.category_name}
                                  title={st.course_title}
                                  size="sm"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-52">
                                    {st.course_title}
                                  </p>
                                  <p className="text-[11px] text-slate-500">
                                    {st.completed_lessons} / {st.total_lessons} lessons •{' '}
                                    {st.quizzes_passed} exams passed
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-3.5 min-w-36">
                              <div className="flex items-center gap-2.5">
                                <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${
                                      isCompleted ? 'bg-emerald-500' : 'bg-[#1e40af]'
                                    }`}
                                    style={{ width: `${st.progress_percent}%` }}
                                  />
                                </div>
                                <span className="text-xs font-bold text-slate-700 dark:text-slate-200 w-9 text-right">
                                  {st.progress_percent}%
                                </span>
                              </div>
                            </td>
                            <td className="px-5 py-3.5">
                              <span
                                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border whitespace-nowrap ${
                                  isCompleted
                                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                                    : isInProgress
                                      ? 'bg-[#e0e9f8] dark:bg-blue-950/60 border-[#c5d7f2] dark:border-blue-800 text-[#122652] dark:text-blue-300'
                                      : 'bg-amber-50 dark:bg-yellow-400/20 border-amber-300 text-amber-950 dark:text-yellow-300'
                                }`}
                              >
                                {isCompleted
                                  ? 'Completed'
                                  : isInProgress
                                    ? 'In Progress'
                                    : 'Not Started'}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                              {new Date(st.last_active_at || st.enrolled_at).toLocaleDateString(
                                'en-US',
                                { month: 'short', day: 'numeric', year: 'numeric' }
                              )}
                            </td>
                            <td className="px-5 py-3.5 text-right whitespace-nowrap">
                              <Link
                                to={`/courses/${st.course_id}`}
                                className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-[#e0e9f8] dark:hover:bg-slate-700 hover:text-[#122652] px-3 py-1.5 rounded-lg transition"
                              >
                                View Course
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ==========================================
              TAB 5: LEARNING ANALYTICS (INTERACTIVE TREND + DONUT + COURSE BARS)
              ========================================== */}
          {activeTab === 'analytics' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  {
                    label: 'Total Enrollments',
                    value: summary.total_enrollments,
                    icon: Users,
                  },
                  {
                    label: `Completion Rate (${summary.completed_enrollments} Done)`,
                    value: `${summary.completion_rate}%`,
                    icon: CheckCircle2,
                  },
                  {
                    label: 'Avg. Student Progress',
                    value: `${summary.avg_progress}%`,
                    icon: TrendingUp,
                  },
                  {
                    label: 'Published Courses',
                    value: `${summary.published_courses}/${summary.total_courses}`,
                    icon: BookOpen,
                  },
                ].map((kpi) => {
                  const Icon = kpi.icon;
                  return (
                    <div
                      key={kpi.label}
                      className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-5 flex items-center justify-between gap-4 dash-float-card"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                          {kpi.label}
                        </p>
                        <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1.5">
                          {kpi.value}
                        </p>
                      </div>
                      <div className="w-11 h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 text-[#1e40af] dark:text-yellow-400 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Row 2: Interactive Enrollment Trend Chart + Interactive Completion Donut */}
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-4 dash-float-panel">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                        Enrollment Trend
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Monthly student enrollments in your courses (hover points for exact counts)
                      </p>
                    </div>
                    <span className="text-xs font-bold text-blue-700 dark:text-yellow-400">
                      6-Month View
                    </span>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <div className="flex flex-col justify-between text-[11px] font-mono text-slate-400 pb-6 pr-1 text-right min-w-6">
                      {trendYTicks.map((tick) => (
                        <span key={tick}>{tick}</span>
                      ))}
                    </div>

                    <div className="flex-1 relative">
                      <svg
                        viewBox={`0 0 ${svgWidth} ${svgHeight}`}
                        className="w-full h-52 overflow-visible"
                        aria-label="Monthly enrollment trend chart"
                      >
                        {trendYTicks.map((tick, idx) => {
                          const y = padY + (idx / (trendYTicks.length - 1)) * plotH;
                          return (
                            <line
                              key={tick}
                              x1={padX}
                              x2={svgWidth - padX}
                              y1={y}
                              y2={y}
                              stroke="currentColor"
                              strokeDasharray="4 4"
                              className="text-slate-200 dark:text-slate-800"
                            />
                          );
                        })}

                        {trendAreaPath && (
                          <path d={trendAreaPath} fill="#2563EB" fillOpacity="0.1" />
                        )}

                        {trendLinePath && (
                          <path
                            d={trendLinePath}
                            fill="none"
                            stroke="#2563EB"
                            strokeWidth="3"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}

                        {trendPoints.map((pt) => {
                          const isHovered = hoveredTrendIdx === pt.idx;
                          return (
                            <g key={pt.key}>
                              {isHovered && (
                                <line
                                  x1={pt.x}
                                  x2={pt.x}
                                  y1={padY}
                                  y2={padY + plotH}
                                  stroke="#94A3B8"
                                  strokeWidth="1.2"
                                />
                              )}
                              <circle
                                cx={pt.x}
                                cy={pt.y}
                                r={isHovered ? 7 : 4.5}
                                fill={isHovered ? '#FACC15' : '#2563EB'}
                                stroke="#FFFFFF"
                                strokeWidth="2.5"
                                className="transition-all duration-150"
                              />
                              <rect
                                x={pt.x - 36}
                                y={padY}
                                width="72"
                                height={plotH}
                                fill="transparent"
                                className="cursor-pointer"
                                onMouseEnter={() => setHoveredTrendIdx(pt.idx)}
                                onMouseLeave={() => setHoveredTrendIdx(null)}
                              />
                            </g>
                          );
                        })}
                      </svg>

                      {hoveredTrendIdx !== null && trendPoints[hoveredTrendIdx] && (
                        <div
                          className="absolute top-2 z-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg px-3.5 py-2 pointer-events-none -translate-x-1/2"
                          style={{
                            left: `${(trendPoints[hoveredTrendIdx].x / svgWidth) * 100}%`,
                          }}
                        >
                          <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                            {trendPoints[hoveredTrendIdx].label}
                          </p>
                          <p className="text-xs font-bold text-blue-600 dark:text-yellow-400">
                            enrollments : {trendPoints[hoveredTrendIdx].enrollments}
                          </p>
                        </div>
                      )}

                      <div className="flex items-center justify-between px-3 pt-1">
                        {trendPoints.map((pt) => (
                          <span
                            key={pt.key}
                            className={`text-[11px] font-semibold transition ${
                              hoveredTrendIdx === pt.idx
                                ? 'text-blue-600 dark:text-yellow-400 font-extrabold'
                                : 'text-slate-500 dark:text-slate-400'
                            }`}
                          >
                            {pt.label}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Interactive Course Completion Breakdown Donut */}
                <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-5 dash-float-panel">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                      Course Completion Breakdown
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Status across {summary.total_enrollments} enrollment(s) — hover to inspect
                    </p>
                  </div>

                  <div className="relative flex flex-col sm:flex-row items-center gap-5 py-2">
                    {activeHoveredCompletion && (
                      <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full z-30 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl px-3.5 py-2.5 min-w-44 pointer-events-none">
                        <div className="flex items-center gap-2 mb-1">
                          <span
                            className={`w-2.5 h-2.5 rounded-full ${activeHoveredCompletion.dotClass}`}
                          />
                          <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                            {activeHoveredCompletion.label}
                          </p>
                        </div>
                        <p className="text-xs font-bold text-blue-600 dark:text-yellow-400">
                          {activeHoveredCompletion.count} learners ({activeHoveredCompletion.pct}%)
                        </p>
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          Click to filter students →
                        </p>
                      </div>
                    )}

                    <div className="relative w-36 h-36 shrink-0">
                      <svg viewBox="0 0 124 124" className="w-full h-full -rotate-90">
                        <circle
                          cx="62"
                          cy="62"
                          r={donutRadius}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="14"
                          className="text-slate-200 dark:text-slate-800"
                        />
                        {hasAnyEnrollment &&
                          completionSegments.map((seg) => {
                            if (seg.arc <= 0) return null;
                            const isSegHovered = hoveredCompletionKey === seg.key;
                            const isDimmed = hoveredCompletionKey && !isSegHovered;
                            return (
                              <circle
                                key={seg.key}
                                cx="62"
                                cy="62"
                                r={donutRadius}
                                fill="none"
                                stroke={seg.color}
                                strokeWidth={isSegHovered ? '17' : '14'}
                                strokeDasharray={`${seg.arc} ${donutCircumference}`}
                                strokeDashoffset={seg.offset}
                                onMouseEnter={() => setHoveredCompletionKey(seg.key)}
                                onMouseLeave={() => setHoveredCompletionKey(null)}
                                onClick={() => handleJumpToStudentsByStatus(seg.key)}
                                className={`cursor-pointer transition-all duration-200 ${
                                  isDimmed ? 'opacity-35' : 'opacity-100'
                                }`}
                              />
                            );
                          })}
                      </svg>
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-2">
                        <span className="text-xl font-extrabold text-slate-900 dark:text-white leading-tight">
                          {activeHoveredCompletion
                            ? `${activeHoveredCompletion.pct}%`
                            : `${summary.completion_rate}%`}
                        </span>
                        <span className="text-[10px] font-bold uppercase text-slate-500 truncate max-w-full">
                          {activeHoveredCompletion ? activeHoveredCompletion.label : 'Complete'}
                        </span>
                      </div>
                    </div>

                    <div className="flex-1 w-full space-y-2 text-xs">
                      {completionSegments.map((seg) => {
                        const isSegHovered = hoveredCompletionKey === seg.key;
                        return (
                          <button
                            key={seg.key}
                            type="button"
                            onMouseEnter={() => setHoveredCompletionKey(seg.key)}
                            onMouseLeave={() => setHoveredCompletionKey(null)}
                            onClick={() => handleJumpToStudentsByStatus(seg.key)}
                            className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl transition cursor-pointer ${
                              isSegHovered
                                ? 'bg-[#e0e9f8] dark:bg-slate-800 ring-1 ring-blue-500/40'
                                : 'bg-slate-50/70 dark:bg-slate-800/40 hover:bg-[#e0e9f8]/60 dark:hover:bg-slate-800'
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
                </div>
              </div>

              {/* Row 3: Per-Course Performance Breakdown */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-5 dash-float-panel">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                      Course Engagement &amp; Progress
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Hover any course row to highlight enrollment share and average completion
                    </p>
                  </div>
                  <span className="text-xs font-bold text-blue-700 dark:text-yellow-400">
                    {coursePerformance.length} Courses
                  </span>
                </div>

                {coursePerformance.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-6">
                    No course performance data available yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {coursePerformance.map((cp) => {
                      const isHovered = hoveredCourseBarId === cp.id;
                      const enrollBarPct =
                        cp.student_count > 0
                          ? Math.max(8, Math.round((cp.student_count / maxCourseStudents) * 100))
                          : 0;
                      return (
                        <div
                          key={cp.id}
                          onMouseEnter={() => setHoveredCourseBarId(cp.id)}
                          onMouseLeave={() => setHoveredCourseBarId(null)}
                          className={`p-4 rounded-2xl border transition flex flex-col sm:flex-row sm:items-center gap-4 ${
                            isHovered
                              ? 'bg-[#e0e9f8]/50 dark:bg-slate-800 border-blue-400 shadow-xs'
                              : 'bg-slate-50/70 dark:bg-slate-800/50 border-slate-200/70 dark:border-slate-700'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0 sm:w-64 shrink-0">
                            <CourseBrandIcon
                              categoryName={cp.category_name}
                              title={cp.title}
                              size="sm"
                            />
                            <div className="min-w-0">
                              <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                                {cp.title}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate">
                                {cp.student_count} enrolled • {cp.completed_count} completed
                              </p>
                            </div>
                          </div>

                          <div className="flex-1 grid sm:grid-cols-2 gap-3">
                            <div className="space-y-1">
                              <div className="flex justify-between text-[11px] font-semibold">
                                <span className="text-slate-500">Enrollment Volume</span>
                                <span className="text-blue-700 dark:text-yellow-400 font-bold">
                                  {cp.student_count} learners
                                </span>
                              </div>
                              <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${
                                    isHovered ? 'bg-yellow-400' : 'bg-[#1e40af]'
                                  }`}
                                  style={{ width: `${enrollBarPct}%` }}
                                />
                              </div>
                            </div>

                            <div className="space-y-1">
                              <div className="flex justify-between text-[11px] font-semibold">
                                <span className="text-slate-500">Avg. Progress</span>
                                <span className="text-emerald-600 dark:text-emerald-400 font-bold">
                                  {cp.avg_progress}%
                                </span>
                              </div>
                              <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-emerald-500 rounded-full transition-all duration-300"
                                  style={{ width: `${cp.avg_progress}%` }}
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ==========================================
              TAB 6: ACCOUNT SETTINGS
              ========================================== */}
          {activeTab === 'settings' && (
            <AccountSettingsPanel
              showSandboxPrefs
              notificationOptions={INSTRUCTOR_NOTIF_OPTIONS}
            />
          )}
        </>
      )}

      {/* ==========================================
          CREATE NEW COURSE MODAL
          ========================================== */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  Create New Course
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  You can add modules, lessons, labs, and exams right after creating the course.
                </p>
              </div>
              <button
                type="button"
                onClick={handleCloseModal}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {modalFeedback.text && (
              <div
                className={`mb-4 flex items-center gap-2 text-xs font-medium px-3.5 py-2.5 rounded-xl border ${
                  modalFeedback.type === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                    : 'bg-yellow-50 dark:bg-yellow-400/15 border-yellow-400 text-slate-900 dark:text-yellow-200'
                }`}
              >
                {modalFeedback.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-yellow-600 dark:text-yellow-400" />
                )}
                <span>{modalFeedback.text}</span>
              </div>
            )}

            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Course Title *
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. JavaScript Fundamentals & DOM"
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Category *
                  </label>
                  <select
                    required
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Difficulty
                  </label>
                  <select
                    value={formData.difficulty}
                    onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe what students will learn in this course..."
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Learning Objectives (optional)
                </label>
                <textarea
                  rows={2}
                  value={formData.objectives}
                  onChange={(e) => setFormData({ ...formData, objectives: e.target.value })}
                  placeholder="e.g. Build interactive UI components, master ES6+ syntax..."
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Estimated Duration
                  </label>
                  <input
                    type="text"
                    value={formData.estimated_duration}
                    onChange={(e) =>
                      setFormData({ ...formData, estimated_duration: e.target.value })
                    }
                    placeholder="e.g. 8 hours"
                    className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Initial Status
                  </label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="draft">Draft (Hidden)</option>
                    <option value="published">Published (Visible to Students)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                  Thumbnail Banner (Upload or Paste URL)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={formData.thumbnail_url}
                    onChange={(e) => setFormData({ ...formData, thumbnail_url: e.target.value })}
                    placeholder="/courses/... or https://res.cloudinary.com/..."
                    className="flex-1 px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <FileUploadButton
                    endpoint="/upload/thumbnail"
                    accept="image/*"
                    label="Upload Banner"
                    onSuccess={(data) => {
                      setFormData((prev) => ({ ...prev, thumbnail_url: data.url }));
                      setModalFeedback({
                        type: 'success',
                        text: 'Course banner uploaded to cloud!',
                      });
                    }}
                    onError={(msg) => setModalFeedback({ type: 'error', text: msg })}
                  />
                </div>
                {formData.thumbnail_url && (
                  <div className="mt-2.5 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 aspect-video max-h-40 bg-slate-950">
                    <img
                      src={formData.thumbnail_url}
                      alt="Course banner preview"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2.5 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 text-sm font-bold bg-[#1e40af] hover:bg-blue-700 disabled:opacity-60 text-white rounded-xl transition cursor-pointer"
                >
                  {submitting ? 'Creating...' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Instructor AI Teaching Assistant Drawer */}
      <AiAssistantDrawer
        isOpen={aiOpen}
        onClose={() => setAiOpen(false)}
        title="Instructor AI Assistant"
        subtitle="Curriculum authoring & learner engagement co-pilot"
        badgeText="Instructor AI"
        endpoint="/ai/tutor"
        contextPayload={{
          mode: 'instructor',
          courseTitle: `Instructor Studio (${courses.length} Courses)`,
          lessonTitle: 'Instructor Teaching Overview',
          lessonContent: [
            `Instructor: ${user?.full_name || 'Instructor'}`,
            `Teaching Metrics: ${summary.published_courses}/${summary.total_courses} published courses, ${summary.unique_learners} unique learners, ${summary.total_enrollments} enrollments, ${summary.avg_progress}% avg progress, ${summary.completion_rate}% completion rate.`,
            instructorCourseSummary
              ? `Instructor Courses:\n${instructorCourseSummary}`
              : 'No courses created yet.',
          ].join('\n\n'),
        }}
        quickPrompts={[
          'Outline a new course module',
          'Suggest hands-on coding lab ideas',
          'How can I improve student completion?',
          'Draft 5 exam questions for my course',
        ]}
        welcomeMessage={`Hello ${user?.full_name || 'Instructor'}! I can help you design course outlines, write engaging lessons, create HTML/CSS/JS coding lab challenges, or analyze how to boost learner completion across your ${courses.length} course(s).`}
      />
    </DashboardLayout>
  );
}