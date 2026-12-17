import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Users,
  Clock,
  CheckCircle2,
  Lock,
  PlayCircle,
  Target,
  AlertCircle,
  Terminal,
  ClipboardList,
  Award,
  ExternalLink,
  Maximize2,
  X,
  Settings,
  ShieldCheck,
  Info,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import RefreshButton from '../components/RefreshButton';
import CourseBrandIcon from '../components/CourseBrandIcon';

function getFreshConfig() {
  return { params: { _t: new Date().getTime() } };
}

async function fetchCourseDetailPayload(courseParam, user, forceFresh = false) {
  const config = forceFresh ? getFreshConfig() : undefined;
  const courseRes = await api.get(`/courses/${courseParam}`, config);
  const c = courseRes.data.course;

  const [exRes, quizRes, progRes, certRes] = await Promise.all([
    api.get(`/exercises/course/${c.id}`, config).catch(() => ({ data: { exercises: [] } })),
    api.get(`/quizzes/course/${c.id}`, config).catch(() => ({ data: { quizzes: [] } })),
    user
      ? api.get(`/progress/course/${c.id}`, config).catch(() => ({ data: null }))
      : Promise.resolve({ data: null }),
    user
      ? api.get(`/certificates/course/${c.id}/status`, config).catch(() => ({ data: null }))
      : Promise.resolve({ data: null }),
  ]);

  return {
    course: c,
    exercises: exRes.data.exercises || [],
    quizzes: quizRes.data.quizzes || [],
    progress: progRes.data,
    certStatus: certRes.data,
  };
}

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const refreshTimerRef = useRef(null);

  const [course, setCourse] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [progress, setProgress] = useState(null);
  const [certStatus, setCertStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [justRefreshed, setJustRefreshed] = useState(false);
  const [activeTab, setActiveTab] = useState('curriculum');
  const [enrolling, setEnrolling] = useState(false);
  const [claimingCert, setClaimingCert] = useState(false);
  const [bannerPreviewOpen, setBannerPreviewOpen] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const applyPayload = (payload) => {
    setCourse(payload.course);
    setExercises(payload.exercises);
    setQuizzes(payload.quizzes);
    setProgress(payload.progress);
    setCertStatus(payload.certStatus);
  };

  useEffect(() => {
    let isMounted = true;

    const loadCourseAndProgress = async () => {
      try {
        const payload = await fetchCourseDetailPayload(id, user, false);
        if (!isMounted) return;
        applyPayload(payload);
      } catch {
        if (isMounted) setCourse(null);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadCourseAndProgress();

    return () => {
      isMounted = false;
      if (refreshTimerRef.current) {
        window.clearTimeout(refreshTimerRef.current);
      }
    };
  }, [id, user]);

  useEffect(() => {
    if (!bannerPreviewOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') setBannerPreviewOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [bannerPreviewOpen]);

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    setJustRefreshed(false);

    try {
      const [payload] = await Promise.all([
        fetchCourseDetailPayload(id, user, true),
        new Promise((resolve) => window.setTimeout(resolve, 400)),
      ]);
      applyPayload(payload);
      setJustRefreshed(true);
      if (refreshTimerRef.current) window.clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = window.setTimeout(() => setJustRefreshed(false), 2000);
    } catch {
      setMessage({ type: 'error', text: 'Failed to refresh course details.' });
    } finally {
      setRefreshing(false);
    }
  };

  const isSwitchingCourse = Boolean(
    course && String(course.id) !== String(id) && course.slug !== id
  );

  const allLessons = course?.modules?.flatMap((m) => m.lessons || []) || [];
  const completedIds = progress?.completed_lesson_ids || [];
  const isOwnerOrAdmin =
    user && course && (user.id === course.instructor_id || user.role === 'admin');
  const canAccessLessons = Boolean(progress?.isEnrolled || isOwnerOrAdmin);

  const hasCertificateTab = Boolean(progress?.isEnrolled && certStatus);
  const currentTab =
    activeTab === 'certificate' && !hasCertificateTab ? 'curriculum' : activeTab;

  const handleEnroll = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setEnrolling(true);
    setMessage({ type: '', text: '' });
    try {
      const freshConfig = getFreshConfig();
      const res = await api.post(`/progress/enroll/${course.id}`);
      const [progRes, certRes] = await Promise.all([
        api.get(`/progress/course/${course.id}`, freshConfig),
        api.get(`/certificates/course/${course.id}/status`, freshConfig).catch(() => ({
          data: null,
        })),
      ]);
      setProgress(progRes.data);
      setCertStatus(certRes.data);
      setMessage({ type: 'success', text: res.data.message || 'Enrolled successfully!' });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Failed to enroll in this course.',
      });
    } finally {
      setEnrolling(false);
    }
  };

  const handleClaimCertificate = async () => {
    if (!course) return;
    setClaimingCert(true);
    setMessage({ type: '', text: '' });
    try {
      const res = await api.post(`/certificates/issue/${course.id}`);
      setCertStatus((prev) => ({
        ...(prev || {}),
        eligible: true,
        certificate: res.data.certificate,
      }));
      setMessage({
        type: 'success',
        text: res.data.message || 'Certificate issued! You can now view and download it.',
      });
    } catch (err) {
      setMessage({
        type: 'error',
        text: err.response?.data?.message || 'Unable to issue certificate yet.',
      });
    } finally {
      setClaimingCert(false);
    }
  };

  const handleStartOrContinue = () => {
    if (allLessons.length === 0) return;
    const nextUnfinished = allLessons.find((l) => !completedIds.includes(l.id));
    const targetLesson = nextUnfinished || allLessons[0];
    navigate(`/courses/${course.id}/lessons/${targetLesson.id}`);
  };

  if (loading || isSwitchingCourse) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-slate-500">
        Loading course details...
      </div>
    );
  }

  if (!course) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-600 mb-4">Course not found.</p>
        <Link
          to="/courses"
          className="text-blue-600 dark:text-yellow-400 font-semibold hover:underline"
        >
          Back to Course Catalog
        </Link>
      </div>
    );
  }

  const passedExercisesCount = exercises.filter((e) => e.is_passed).length;
  const passedQuizzesCount = quizzes.filter((q) => q.has_passed).length;

  const tabItems = [
    {
      id: 'curriculum',
      label: 'Curriculum',
      count: allLessons.length,
      icon: BookOpen,
    },
    {
      id: 'exercises',
      label: 'Exercises',
      count: exercises.length,
      icon: Terminal,
    },
    {
      id: 'quizzes',
      label: 'Quizzes & Exams',
      count: quizzes.length,
      icon: ClipboardList,
    },
    {
      id: 'overview',
      label: 'About & Objectives',
      icon: Info,
    },
    ...(hasCertificateTab
      ? [
          {
            id: 'certificate',
            label: 'Certificate',
            icon: Award,
            highlight: Boolean(certStatus?.certificate || certStatus?.eligible),
          },
        ]
      : []),
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-6 space-y-5">
      {/* Compact Top Navigation & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4">
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-yellow-400 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Courses
          </Link>
          {user?.role === 'admin' && (
            <Link
              to="/dashboard/admin"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-blue-700 dark:text-yellow-400 hover:underline"
            >
              <ShieldCheck className="w-4 h-4" />
              Admin Control Center
            </Link>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <RefreshButton
            onClick={handleRefresh}
            loading={refreshing}
            justRefreshed={justRefreshed}
          />
          {isOwnerOrAdmin && (
            <Link
              to={`/instructor/courses/${course.id}/manage`}
              className="inline-flex items-center gap-1.5 bg-[#1e40af] hover:bg-blue-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition"
            >
              <Settings className="w-3.5 h-3.5 text-yellow-400" />
              Manage Content
            </Link>
          )}
        </div>
      </div>

      {/* Draft Preview Notice for Admin / Owner */}
      {course.status === 'draft' && isOwnerOrAdmin && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-yellow-50 dark:bg-yellow-400/15 border border-yellow-400 text-slate-900 dark:text-yellow-200 px-4 py-3 rounded-2xl text-xs sm:text-sm">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-4 h-4 text-yellow-600 dark:text-yellow-400 shrink-0" />
            <span>
              <strong>Draft Preview Mode:</strong> This course is unpublished. You have full access
              to inspect its modules, lessons, exercises, and exams.
            </span>
          </div>
          <Link
            to={`/instructor/courses/${course.id}/manage`}
            className="inline-flex items-center justify-center gap-1.5 bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-xs font-bold px-3.5 py-1.5 rounded-xl shrink-0 transition"
          >
            <Settings className="w-3.5 h-3.5" />
            Edit / Publish
          </Link>
        </div>
      )}

      {/* ==========================================
          COMPACT ABOVE-THE-FOLD HERO CARD (NO DUPLICATE PILLS)
          ========================================== */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-5 sm:p-6 dash-float-panel">
        <div className="grid lg:grid-cols-12 gap-5 items-center">
          {/* Left: Compact Small Banner Thumbnail */}
          <div className="lg:col-span-4">
            <div className="group relative aspect-video w-full rounded-2xl overflow-hidden bg-[#0d1633] border border-slate-200 dark:border-slate-700 flex items-center justify-center">
              {course.thumbnail_url ? (
                <>
                  <img
                    src={course.thumbnail_url}
                    alt={course.title}
                    onClick={() => setBannerPreviewOpen(true)}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out cursor-zoom-in"
                  />
                  <button
                    type="button"
                    onClick={() => setBannerPreviewOpen(true)}
                    title="Preview full banner"
                    className="absolute bottom-2 right-2 inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-950/80 hover:bg-[#1e40af] text-white border border-white/20 transition cursor-pointer"
                  >
                    <Maximize2 className="w-3 h-3 text-yellow-400" />
                    <span>Preview</span>
                  </button>
                </>
              ) : (
                <CourseBrandIcon
                  categoryName={course.category_name}
                  title={course.title}
                  size="lg"
                />
              )}
            </div>
          </div>

          {/* Middle: Course Title, Instructor, Compact Description (Clean — No Redundant Pills) */}
          <div className="lg:col-span-5 space-y-2.5 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#e0e9f8] dark:bg-blue-950 text-[#122652] dark:text-blue-300 border border-[#c5d7f2] dark:border-blue-800">
                {course.category_name}
              </span>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-yellow-400/20 text-amber-950 dark:text-yellow-300 border border-amber-200/80 dark:border-yellow-500/30">
                {course.difficulty}
              </span>
              {course.status === 'draft' && (
                <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
                  Draft
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-snug">
              {course.title}
            </h1>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
              {course.description}
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-slate-500 dark:text-slate-400 pt-1">
              <span>
                Instructor:{' '}
                <strong className="text-slate-800 dark:text-slate-200">
                  {course.instructor_name}
                </strong>
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-yellow-500" />
                {course.student_count || 0} enrolled
              </span>
              {course.estimated_duration && (
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" />
                  {course.estimated_duration}
                </span>
              )}
            </div>
          </div>

          {/* Right: Progress & Direct Action Box */}
          <div className="lg:col-span-3 lg:border-l border-t lg:border-t-0 border-slate-200/80 dark:border-slate-800 pt-4 lg:pt-0 lg:pl-5 flex flex-col justify-center space-y-3">
            {progress?.isEnrolled && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600 dark:text-slate-300">Your Progress</span>
                  <span
                    className={`font-bold ${
                      progress.progress_percent === 100
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-blue-700 dark:text-yellow-400'
                    }`}
                  >
                    {progress.progress_percent}%
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      progress.progress_percent === 100 ? 'bg-emerald-500' : 'bg-[#1e40af]'
                    }`}
                    style={{ width: `${progress.progress_percent}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500">
                  {progress.completed_lessons} of {progress.total_lessons} lessons completed
                </p>
              </div>
            )}

            {canAccessLessons ? (
              <button
                type="button"
                disabled={allLessons.length === 0}
                onClick={handleStartOrContinue}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#1e40af] hover:bg-blue-700 disabled:opacity-50 text-white text-sm font-bold py-2.5 px-4 rounded-xl transition cursor-pointer"
              >
                <PlayCircle className="w-4 h-4 text-yellow-400" />
                <span>
                  {allLessons.length === 0
                    ? 'Lessons Coming Soon'
                    : progress?.completed_lessons > 0
                      ? 'Continue Learning'
                      : isOwnerOrAdmin && !progress?.isEnrolled
                        ? 'Preview Lessons'
                        : 'Start Learning'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                disabled={enrolling}
                onClick={handleEnroll}
                className="w-full inline-flex items-center justify-center gap-2 bg-[#1e40af] hover:bg-blue-700 disabled:opacity-60 text-white text-sm font-bold py-2.5 px-4 rounded-xl transition cursor-pointer"
              >
                {enrolling ? 'Enrolling...' : user ? 'Enroll for Free' : 'Sign In to Enroll'}
              </button>
            )}

            {hasCertificateTab && (certStatus.certificate || certStatus.eligible) && (
              <button
                type="button"
                onClick={() => setActiveTab('certificate')}
                className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-bold py-2 px-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 transition cursor-pointer"
              >
                <Award className="w-3.5 h-3.5" />
                <span>{certStatus.certificate ? 'View QR Certificate' : 'Claim Certificate'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Inline Feedback Notice */}
        {message.text && (
          <div
            className={`mt-4 flex items-center justify-between gap-2 text-xs font-semibold px-3.5 py-2.5 rounded-xl border ${
              message.type === 'success'
                ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                : 'bg-yellow-50 dark:bg-yellow-400/15 border-yellow-400 text-slate-900 dark:text-yellow-200'
            }`}
          >
            <div className="flex items-center gap-2">
              {message.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-yellow-600 dark:text-yellow-400" />
              )}
              <span>{message.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setMessage({ type: '', text: '' })}
              className="opacity-70 hover:opacity-100 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* ==========================================
          1-CLICK CONTENT TAB SWITCHER (SOFT MUTED BRAND SELECTED STYLE)
          ========================================== */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-1.5 flex flex-wrap items-center gap-1.5">
        {tabItems.map((tab) => {
          const Icon = tab.icon;
          const isActive = currentTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition cursor-pointer ${
                isActive
                  ? 'bg-[#e0e9f8] dark:bg-slate-800 text-[#122652] dark:text-yellow-300 border-[#b8cdf0] dark:border-slate-700 font-bold'
                  : 'text-slate-600 dark:text-slate-300 border-transparent hover:bg-slate-100 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon
                className={`w-4 h-4 ${
                  isActive
                    ? 'text-[#1e40af] dark:text-yellow-400'
                    : tab.highlight
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-slate-500 dark:text-slate-400'
                }`}
              />
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                    isActive
                      ? 'bg-[#122652] dark:bg-yellow-400 text-white dark:text-slate-950'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ==========================================
          TAB 1: CURRICULUM (MODULES & LESSONS)
          ========================================== */}
      {currentTab === 'curriculum' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden dash-float-panel">
          <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              Course Curriculum
            </h2>
            <span className="text-xs font-semibold text-slate-500">
              {course.modules?.length || 0} Modules • {allLessons.length} Lessons
            </span>
          </div>

          {course.modules?.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No modules have been added to this course yet.
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {course.modules.map((mod, mIdx) => (
                <div key={mod.id}>
                  <div className="px-6 py-3 bg-slate-50 dark:bg-slate-800/80 font-bold text-xs sm:text-sm text-slate-900 dark:text-white flex items-center justify-between gap-2">
                    <span>
                      Module {mIdx + 1}: {mod.title}
                    </span>
                    <span className="text-xs font-semibold text-blue-700 dark:text-yellow-400 shrink-0">
                      {mod.lessons?.length || 0} lessons
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {mod.lessons?.map((lesson, lIdx) => {
                      const isDone = completedIds.includes(lesson.id);
                      return (
                        <div
                          key={lesson.id}
                          className="px-6 py-3 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {isDone ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                            ) : canAccessLessons ? (
                              <PlayCircle className="w-4 h-4 text-blue-700 dark:text-yellow-400 shrink-0" />
                            ) : (
                              <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                            )}
                            <span className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                              {mIdx + 1}.{lIdx + 1} {lesson.title}
                            </span>
                          </div>

                          {canAccessLessons ? (
                            <Link
                              to={`/courses/${course.id}/lessons/${lesson.id}`}
                              className="text-xs font-bold text-blue-700 dark:text-yellow-400 hover:underline shrink-0"
                            >
                              {isDone ? 'Review' : 'Open Lesson'}
                            </Link>
                          ) : (
                            <span className="text-xs text-slate-400 shrink-0">Enroll to unlock</span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==========================================
          TAB 2: CODING PRACTICE EXERCISES
          ========================================== */}
      {currentTab === 'exercises' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden dash-float-panel">
          <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-blue-700 dark:text-yellow-400" />
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Coding Practice Exercises
              </h2>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              {passedExercisesCount} / {exercises.length} Passed
            </span>
          </div>

          {exercises.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <Terminal className="w-9 h-9 text-slate-300 dark:text-slate-600 mx-auto" />
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                No practice exercises yet
              </p>
              <p className="text-xs text-slate-500">
                Hands-on coding exercises for this course will appear here once added.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {exercises.map((ex) => (
                <div
                  key={ex.id}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"
                >
                  <div className="flex items-start gap-3">
                    {ex.is_passed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                    ) : canAccessLessons ? (
                      <Terminal className="w-4 h-4 text-blue-700 dark:text-yellow-400 shrink-0 mt-1" />
                    ) : (
                      <Lock className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          {ex.title}
                        </span>
                        <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#e0e9f8] dark:bg-blue-950 text-[#122652] dark:text-blue-300">
                          {ex.exercise_type}
                        </span>
                        {ex.is_passed && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300">
                            Passed
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-1">
                        {ex.instructions}
                      </p>
                    </div>
                  </div>

                  {canAccessLessons ? (
                    <Link
                      to={`/exercises/${ex.id}`}
                      className="inline-flex items-center justify-center bg-[#e0e9f8] hover:bg-[#1e40af] dark:bg-slate-800 dark:hover:bg-blue-600 text-[#122652] dark:text-yellow-300 hover:text-white border border-[#c5d7f2] dark:border-slate-700 hover:border-transparent text-xs font-bold px-3.5 py-2 rounded-xl transition shrink-0"
                    >
                      {ex.is_passed ? 'Practice Again' : 'Solve Exercise'}
                    </Link>
                  ) : (
                    <span className="text-xs text-slate-400 shrink-0">Enroll to unlock</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==========================================
          TAB 3: QUIZZES & EXAMS
          ========================================== */}
      {currentTab === 'quizzes' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden dash-float-panel">
          <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-blue-700 dark:text-yellow-400" />
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Exams &amp; Quizzes
              </h2>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              {passedQuizzesCount} / {quizzes.length} Passed
            </span>
          </div>

          {quizzes.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <ClipboardList className="w-9 h-9 text-slate-300 dark:text-slate-600 mx-auto" />
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                No exams published yet
              </p>
              <p className="text-xs text-slate-500">
                Graded quizzes and exams for this course will appear here once added.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {quizzes.map((q) => (
                <div
                  key={q.id}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"
                >
                  <div className="flex items-start gap-3">
                    {q.has_passed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                    ) : canAccessLessons ? (
                      <ClipboardList className="w-4 h-4 text-blue-700 dark:text-yellow-400 shrink-0 mt-1" />
                    ) : (
                      <Lock className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          {q.title}
                        </span>
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#e0e9f8] dark:bg-blue-950 text-[#122652] dark:text-blue-300">
                          {q.question_count} Questions
                        </span>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                          Pass: {q.passing_score}%
                        </span>
                        {q.time_limit_minutes && (
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 dark:bg-yellow-400/20 text-amber-900 dark:text-yellow-300">
                            {q.time_limit_minutes} min
                          </span>
                        )}
                        {q.best_score !== null && (
                          <span
                            className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                              q.has_passed
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                                : 'bg-yellow-50 dark:bg-yellow-400/20 border-yellow-300 text-slate-900 dark:text-yellow-300'
                            }`}
                          >
                            Best: {q.best_score}%
                          </span>
                        )}
                      </div>
                      {q.description && (
                        <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5 line-clamp-1">
                          {q.description}
                        </p>
                      )}
                    </div>
                  </div>

                  {canAccessLessons ? (
                    <Link
                      to={`/quizzes/${q.id}`}
                      className="inline-flex items-center justify-center bg-[#e0e9f8] hover:bg-[#1e40af] dark:bg-slate-800 dark:hover:bg-blue-600 text-[#122652] dark:text-yellow-300 hover:text-white border border-[#c5d7f2] dark:border-slate-700 hover:border-transparent text-xs font-bold px-3.5 py-2 rounded-xl transition shrink-0"
                    >
                      {q.has_passed ? 'Retake Exam' : 'Take Exam'}
                    </Link>
                  ) : (
                    <span className="text-xs text-slate-400 shrink-0">Enroll to unlock</span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ==========================================
          TAB 4: ABOUT & LEARNING OBJECTIVES
          ========================================== */}
      {currentTab === 'overview' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-3 dash-float-panel">
            <div className="flex items-center gap-3">
              <CourseBrandIcon
                categoryName={course.category_name}
                title={course.title}
                size="sm"
              />
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                About This Course
              </h2>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
              {course.description}
            </p>
          </div>

          {course.objectives && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-3 dash-float-panel">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-blue-700 dark:text-yellow-400" />
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  What You&apos;ll Learn
                </h2>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                {course.objectives}
              </p>
            </div>
          )}
        </div>
      )}

      {/* ==========================================
          TAB 5: COURSE CERTIFICATE
          ========================================== */}
      {currentTab === 'certificate' && hasCertificateTab && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 dash-float-panel">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-yellow-400 text-slate-950 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
                QR-Verified Course Certificate
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Complete all course lessons and pass all exams to unlock your official AB Education
                certificate.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-bold">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border ${
                    certStatus.lessons_done
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Lessons: {certStatus.completed_lessons} / {certStatus.total_lessons}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border ${
                    certStatus.quizzes_done
                      ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Exams: {certStatus.passed_quizzes} / {certStatus.total_quizzes}
                </span>
              </div>
            </div>
          </div>

          <div className="shrink-0">
            {certStatus.certificate ? (
              <Link
                to={`/verify/${certStatus.certificate.certificate_code}`}
                className="inline-flex items-center gap-2 bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-200 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 font-bold text-sm px-5 py-3 rounded-xl transition"
              >
                <Award className="w-4 h-4" />
                View &amp; Download Certificate
                <ExternalLink className="w-4 h-4" />
              </Link>
            ) : certStatus.eligible ? (
              <button
                type="button"
                disabled={claimingCert}
                onClick={handleClaimCertificate}
                className="inline-flex items-center gap-2 bg-[#1e40af] hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm px-5 py-3 rounded-xl transition cursor-pointer"
              >
                <Award className="w-4 h-4 text-yellow-400" />
                {claimingCert ? 'Generating Certificate...' : 'Claim Your Certificate'}
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 px-4 py-2.5 rounded-xl">
                <Lock className="w-3.5 h-3.5" />
                Complete all requirements to unlock
              </span>
            )}
          </div>
        </div>
      )}

      {/* Interactive Fullscreen Banner Lightbox Modal */}
      {bannerPreviewOpen && course.thumbnail_url && (
        <div
          onClick={() => setBannerPreviewOpen(false)}
          className="fixed inset-0 z-50 bg-slate-950/85 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full rounded-2xl overflow-hidden border border-slate-700 shadow-2xl bg-slate-950"
          >
            <button
              type="button"
              onClick={() => setBannerPreviewOpen(false)}
              aria-label="Close banner preview"
              className="absolute top-3 right-3 z-10 w-9 h-9 rounded-xl bg-slate-950/85 hover:bg-blue-600 text-white flex items-center justify-center border border-white/20 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={course.thumbnail_url}
              alt={course.title}
              className="w-full max-h-[82vh] object-contain bg-slate-950"
            />
            <div className="px-5 py-3 bg-[#0d1633] border-t border-slate-800 flex items-center justify-between gap-2 text-xs text-slate-300">
              <span className="font-bold text-white truncate">{course.title}</span>
              <span className="text-yellow-400 font-bold shrink-0">{course.category_name}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}