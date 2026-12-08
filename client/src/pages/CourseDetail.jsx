import { useState, useEffect } from 'react';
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
  Sparkles,
  GraduationCap,
  Settings,
  ShieldCheck,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [exercises, setExercises] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [progress, setProgress] = useState(null);
  const [certStatus, setCertStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [claimingCert, setClaimingCert] = useState(false);
  const [bannerPreviewOpen, setBannerPreviewOpen] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    let isMounted = true;

    const loadCourseAndProgress = async () => {
      try {
        const courseRes = await api.get(`/courses/${id}`);
        if (!isMounted) return;
        const c = courseRes.data.course;
        setCourse(c);

        const exPromise = api
          .get(`/exercises/course/${c.id}`)
          .catch(() => ({ data: { exercises: [] } }));
        const quizPromise = api
          .get(`/quizzes/course/${c.id}`)
          .catch(() => ({ data: { quizzes: [] } }));
        const progPromise = user
          ? api.get(`/progress/course/${c.id}`).catch(() => ({ data: null }))
          : Promise.resolve({ data: null });
        const certPromise = user
          ? api.get(`/certificates/course/${c.id}/status`).catch(() => ({ data: null }))
          : Promise.resolve({ data: null });

        const [exRes, quizRes, progRes, certRes] = await Promise.all([
          exPromise,
          quizPromise,
          progPromise,
          certPromise,
        ]);
        if (!isMounted) return;

        setExercises(exRes.data.exercises || []);
        setQuizzes(quizRes.data.quizzes || []);
        setProgress(progRes.data);
        setCertStatus(certRes.data);
      } catch {
        if (isMounted) setCourse(null);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadCourseAndProgress();

    return () => {
      isMounted = false;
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

  const allLessons = course?.modules?.flatMap((m) => m.lessons || []) || [];
  const completedIds = progress?.completed_lesson_ids || [];
  const isOwnerOrAdmin =
    user && course && (user.id === course.instructor_id || user.role === 'admin');
  const canAccessLessons = Boolean(progress?.isEnrolled || isOwnerOrAdmin);

  const handleEnroll = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    setEnrolling(true);
    setMessage({ type: '', text: '' });
    try {
      const res = await api.post(`/progress/enroll/${course.id}`);
      const [progRes, certRes] = await Promise.all([
        api.get(`/progress/course/${course.id}`),
        api.get(`/certificates/course/${course.id}/status`).catch(() => ({ data: null })),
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

  const scrollToSection = (sectionId) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  if (loading) {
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

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4">
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-yellow-400 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Courses
          </Link>
          {user?.role === 'admin' && (
            <Link
              to="/dashboard/admin"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-yellow-400 hover:underline"
            >
              <ShieldCheck className="w-4 h-4" />
              Admin Control Center
            </Link>
          )}
        </div>

        {isOwnerOrAdmin && (
          <Link
            to={`/instructor/courses/${course.id}/manage`}
            className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition"
          >
            <Settings className="w-3.5 h-3.5" />
            Manage Course Content
          </Link>
        )}
      </div>

      {/* Draft Preview Notice for Admin / Owner */}
      {course.status === 'draft' && isOwnerOrAdmin && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-yellow-50 dark:bg-yellow-400/15 border border-yellow-400 text-slate-900 dark:text-yellow-200 px-5 py-3.5 rounded-2xl text-sm">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="w-5 h-5 text-yellow-600 dark:text-yellow-400 shrink-0" />
            <span>
              <strong>Draft Preview Mode:</strong> This course is currently unpublished. You have
              full access to inspect its modules, lessons, exercises, and exams.
            </span>
          </div>
          <Link
            to={`/instructor/courses/${course.id}/manage`}
            className="inline-flex items-center justify-center gap-1.5 bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-xs font-bold px-3.5 py-2 rounded-xl shrink-0 transition"
          >
            <Settings className="w-3.5 h-3.5" />
            Edit / Publish
          </Link>
        </div>
      )}

      {/* ==========================================
          HERO CARD: FULL UNCROPPED INTERACTIVE BANNER ABOVE DESCRIPTION
          ========================================== */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xs overflow-hidden interactive-panel">
        {/* Clean Uncropped 16:9 Interactive Banner (Deep Blue-Black Backdrop) */}
        <div className="group relative w-full aspect-video max-h-115 overflow-hidden bg-slate-950 flex items-center justify-center">
          {course.thumbnail_url ? (
            <>
              <img
                src={course.thumbnail_url}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-30"
              />
              <img
                src={course.thumbnail_url}
                alt={course.title}
                onClick={() => setBannerPreviewOpen(true)}
                className="relative z-10 w-full h-full object-contain group-hover:scale-[1.03] transition-transform duration-500 ease-out cursor-zoom-in"
              />
            </>
          ) : (
            <div className="w-full h-full bg-[#0d1633] flex items-center justify-center">
              <GraduationCap className="w-24 h-24 text-yellow-400/40" />
            </div>
          )}

          {/* Compact Fullscreen Preview Button at Bottom-Right Only */}
          {course.thumbnail_url && (
            <button
              type="button"
              onClick={() => setBannerPreviewOpen(true)}
              className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4 z-20 inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl bg-slate-950/85 hover:bg-blue-600 text-white border border-white/20 shadow-md transition cursor-pointer"
            >
              <Maximize2 className="w-3.5 h-3.5 text-yellow-400" />
              <span>Preview Banner</span>
            </button>
          )}

          {/* Flat Brand Blue Accent Strip */}
          <div className="absolute bottom-0 inset-x-0 z-20 h-1 bg-blue-600" />
        </div>

        {/* Sleek Flat Blue-Black Course Title & Quick-Jump Bar */}
        <div className="bg-[#0d1633] dark:bg-slate-950 px-6 sm:px-8 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-blue-600 text-white">
                <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
                {course.category_name}
              </span>
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-yellow-400 text-slate-950">
                {course.difficulty}
              </span>
              {course.status === 'draft' && (
                <span className="text-xs font-bold uppercase px-3 py-1 rounded-full bg-white text-slate-950">
                  Draft
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {course.title}
            </h1>
            <p className="text-xs sm:text-sm text-blue-100/90 font-medium">
              Instructor: <strong className="text-yellow-400">{course.instructor_name}</strong>
              {course.estimated_duration && ` • ${course.estimated_duration}`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => scrollToSection('curriculum')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5 text-blue-300" />
              {allLessons.length} Lessons
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('exercises')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition cursor-pointer"
            >
              <Terminal className="w-3.5 h-3.5 text-white" />
              {exercises.length} Exercises
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('quizzes')}
              className="inline-flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 transition cursor-pointer"
            >
              <ClipboardList className="w-3.5 h-3.5 text-yellow-400" />
              {quizzes.length} Exams
            </button>
          </div>
        </div>

        {/* Course Description & Enrollment Action Row */}
        <div className="grid lg:grid-cols-12">
          <div className="lg:col-span-8 p-6 sm:p-8 space-y-5">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-yellow-400">
                About This Course
              </span>
              <p className="text-slate-700 text-sm sm:text-base leading-relaxed">
                {course.description}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-100 text-xs sm:text-sm text-slate-600">
              <span className="inline-flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-blue-600 dark:text-yellow-400" />
                {course.modules?.length || 0} Modules ({allLessons.length} Lessons)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-blue-600 dark:text-yellow-400" />
                {exercises.length} Practice Labs
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ClipboardList className="w-4 h-4 text-blue-600 dark:text-yellow-400" />
                {quizzes.length} Graded Exams
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Users className="w-4 h-4 text-yellow-500" />
                {course.student_count || 0} Enrolled
              </span>
              {course.estimated_duration && (
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-slate-500" />
                  {course.estimated_duration}
                </span>
              )}
            </div>
          </div>

          {/* Right Enrollment / Progress Card */}
          <div className="lg:col-span-4 bg-slate-50 dark:bg-slate-900 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-800 p-6 sm:p-8 flex flex-col justify-center space-y-4">
            {progress?.isEnrolled && (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-700">Your Progress</span>
                  <span
                    className={`font-bold ${
                      progress.progress_percent === 100
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-blue-600 dark:text-yellow-400'
                    }`}
                  >
                    {progress.progress_percent}%
                  </span>
                </div>
                <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      progress.progress_percent === 100 ? 'bg-emerald-500' : 'bg-blue-600'
                    }`}
                    style={{ width: `${progress.progress_percent}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500">
                  {progress.completed_lessons} of {progress.total_lessons} lessons completed
                </p>
              </div>
            )}

            {canAccessLessons ? (
              <button
                type="button"
                disabled={allLessons.length === 0}
                onClick={handleStartOrContinue}
                className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition cursor-pointer"
              >
                <PlayCircle className="w-5 h-5" />
                {allLessons.length === 0
                  ? 'Lessons Coming Soon'
                  : progress?.completed_lessons > 0
                    ? 'Continue Learning'
                    : isOwnerOrAdmin && !progress?.isEnrolled
                      ? 'Preview Lessons'
                      : 'Start Learning'}
              </button>
            ) : (
              <button
                type="button"
                disabled={enrolling}
                onClick={handleEnroll}
                className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition cursor-pointer"
              >
                {enrolling
                  ? 'Enrolling...'
                  : user
                    ? 'Enroll for Free'
                    : 'Sign In to Enroll'}
              </button>
            )}

            {isOwnerOrAdmin && (
              <Link
                to={`/instructor/courses/${course.id}/manage`}
                className="w-full inline-flex items-center justify-center gap-2 bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-blue-700 dark:text-yellow-300 font-bold text-sm py-2.5 rounded-xl transition"
              >
                <Settings className="w-4 h-4" />
                Manage Modules, Lessons &amp; Exams
              </Link>
            )}

            {message.text && (
              <div
                className={`flex items-center gap-2 text-xs px-3 py-2.5 rounded-xl border ${
                  message.type === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                    : 'bg-yellow-50 dark:bg-yellow-400/15 border-yellow-400 text-slate-900 dark:text-yellow-200'
                }`}
              >
                {message.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-yellow-600 dark:text-yellow-400" />
                )}
                <span>{message.text}</span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Learning Objectives */}
      {course.objectives && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs p-6 sm:p-8 interactive-panel">
          <div className="flex items-center gap-2 mb-3">
            <Target className="w-5 h-5 text-blue-600 dark:text-yellow-400" />
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              What You&apos;ll Learn
            </h2>
          </div>
          <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
            {course.objectives}
          </p>
        </div>
      )}

      {/* Course Curriculum */}
      <div
        id="curriculum"
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden scroll-mt-24 interactive-panel"
      >
        <div className="h-1 w-full bg-blue-600" />
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">Course Curriculum</h2>
          <span className="text-xs font-semibold text-slate-500">
            {course.modules?.length || 0} Modules • {allLessons.length} Lessons
          </span>
        </div>

        {course.modules?.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No modules have been added to this course yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {course.modules.map((mod, mIdx) => (
              <div key={mod.id}>
                <div className="px-6 py-3.5 bg-blue-50 dark:bg-slate-800 font-bold text-sm text-blue-950 dark:text-white flex items-center justify-between gap-2">
                  <span>
                    Module {mIdx + 1}: {mod.title}
                  </span>
                  <span className="text-xs font-semibold text-blue-700 dark:text-yellow-400 shrink-0">
                    {mod.lessons?.length || 0} lessons
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {mod.lessons?.map((lesson, lIdx) => {
                    const isDone = completedIds.includes(lesson.id);
                    return (
                      <div
                        key={lesson.id}
                        className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-blue-50/50 dark:hover:bg-slate-800/50 transition"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                          ) : canAccessLessons ? (
                            <PlayCircle className="w-4 h-4 text-blue-600 dark:text-yellow-400 shrink-0" />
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
                            className="text-xs font-bold text-blue-600 dark:text-yellow-400 hover:underline shrink-0"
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

      {/* Practice Exercises Section */}
      {exercises.length > 0 && (
        <div
          id="exercises"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden scroll-mt-24 interactive-panel"
        >
          <div className="h-1 w-full bg-yellow-400" />
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Terminal className="w-5 h-5 text-blue-600 dark:text-yellow-400" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Coding Practice Exercises
              </h2>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              {exercises.filter((e) => e.is_passed).length} / {exercises.length} Passed
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {exercises.map((ex) => (
              <div
                key={ex.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-blue-50/50 dark:hover:bg-slate-800/50 transition"
              >
                <div className="flex items-start gap-3">
                  {ex.is_passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                  ) : canAccessLessons ? (
                    <Terminal className="w-4 h-4 text-blue-600 dark:text-yellow-400 shrink-0 mt-1" />
                  ) : (
                    <Lock className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {ex.title}
                      </span>
                      <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                        {ex.exercise_type}
                      </span>
                      {ex.is_passed && (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300">
                          Passed
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">{ex.instructions}</p>
                  </div>
                </div>

                {canAccessLessons ? (
                  <Link
                    to={`/exercises/${ex.id}`}
                    className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition shrink-0"
                  >
                    {ex.is_passed ? 'Practice Again' : 'Solve Exercise'}
                  </Link>
                ) : (
                  <span className="text-xs text-slate-400 shrink-0">Enroll to unlock</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Quizzes & Assessments Section */}
      {quizzes.length > 0 && (
        <div
          id="quizzes"
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden scroll-mt-24 interactive-panel"
        >
          <div className="h-1 w-full bg-blue-600" />
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-blue-600 dark:text-yellow-400" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Exams &amp; Quizzes
              </h2>
            </div>
            <span className="text-xs font-semibold text-slate-500">
              {quizzes.filter((q) => q.has_passed).length} / {quizzes.length} Passed
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {quizzes.map((q) => (
              <div
                key={q.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-blue-50/50 dark:hover:bg-slate-800/50 transition"
              >
                <div className="flex items-start gap-3">
                  {q.has_passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-1" />
                  ) : canAccessLessons ? (
                    <ClipboardList className="w-4 h-4 text-blue-600 dark:text-yellow-400 shrink-0 mt-1" />
                  ) : (
                    <Lock className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900 dark:text-white">
                        {q.title}
                      </span>
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                        {q.question_count} Questions
                      </span>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        Pass: {q.passing_score}%
                      </span>
                      {q.time_limit_minutes && (
                        <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-yellow-100 dark:bg-yellow-400/20 text-blue-900 dark:text-yellow-300">
                          {q.time_limit_minutes} min
                        </span>
                      )}
                      {q.best_score !== null && (
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                            q.has_passed
                              ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                              : 'bg-yellow-100 dark:bg-yellow-400/20 text-slate-900 dark:text-yellow-300'
                          }`}
                        >
                          Best: {q.best_score}%
                        </span>
                      )}
                    </div>
                    {q.description && (
                      <p className="text-xs text-slate-600 mt-0.5 line-clamp-1">{q.description}</p>
                    )}
                  </div>
                </div>

                {canAccessLessons ? (
                  <Link
                    to={`/quizzes/${q.id}`}
                    className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition shrink-0"
                  >
                    {q.has_passed ? 'Retake Exam' : 'Take Exam'}
                  </Link>
                ) : (
                  <span className="text-xs text-slate-400 shrink-0">Enroll to unlock</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Course Certificate Section */}
      {progress?.isEnrolled && certStatus && (
        <div
          id="certificate"
          className="bg-white dark:bg-slate-900 border-2 border-yellow-400 rounded-2xl shadow-xs p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 interactive-panel"
        >
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-yellow-400 text-slate-950 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                QR-Verified Course Certificate
              </h2>
              <p className="text-sm text-slate-600">
                Complete all course lessons and pass all exams to unlock your official AB Education
                certificate.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-bold">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full ${
                    certStatus.lessons_done
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Lessons: {certStatus.completed_lessons} / {certStatus.total_lessons}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full ${
                    certStatus.quizzes_done
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                      : 'bg-slate-100 text-slate-600'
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
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm px-5 py-3 rounded-xl transition cursor-pointer"
              >
                <Award className="w-4 h-4 text-yellow-400" />
                {claimingCert ? 'Generating Certificate...' : 'Claim Your Certificate'}
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 px-4 py-2.5 rounded-xl">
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