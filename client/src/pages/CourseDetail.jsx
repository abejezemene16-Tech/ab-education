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
        <Link to="/courses" className="text-blue-600 font-semibold hover:underline">
          Back to Course Catalog
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <Link
        to="/courses"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Courses
      </Link>

      {/* Hero Section */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden grid lg:grid-cols-12">
        <div className="lg:col-span-8 p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold uppercase px-2.5 py-1 rounded-full bg-blue-50 text-blue-700">
              {course.category_name}
            </span>
            <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-700">
              {course.difficulty}
            </span>
          </div>

          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            {course.title}
          </h1>
          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            {course.description}
          </p>

          <div className="flex flex-wrap items-center gap-5 pt-2 text-sm text-slate-600">
            <span>
              Instructor:{' '}
              <strong className="text-slate-900">{course.instructor_name}</strong>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="w-4 h-4 text-blue-600" />
              {allLessons.length} Lessons
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Terminal className="w-4 h-4 text-emerald-600" />
              {exercises.length} Exercises
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ClipboardList className="w-4 h-4 text-indigo-600" />
              {quizzes.length} Quizzes
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="w-4 h-4 text-amber-600" />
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

        {/* Enrollment Action Card */}
        <div className="lg:col-span-4 bg-slate-50 border-t lg:border-t-0 lg:border-l border-slate-200 p-6 sm:p-8 flex flex-col justify-center space-y-4">
          {course.thumbnail_url && (
            <img
              src={course.thumbnail_url}
              alt={course.title}
              className="w-full h-36 object-cover rounded-xl border border-slate-200"
            />
          )}

          {progress?.isEnrolled && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-700">Your Progress</span>
                <span className="text-blue-600">{progress.progress_percent}%</span>
              </div>
              <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-600 rounded-full transition-all duration-300"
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
              className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl shadow-sm transition cursor-pointer"
            >
              <PlayCircle className="w-5 h-5" />
              {allLessons.length === 0
                ? 'Lessons Coming Soon'
                : progress?.completed_lessons > 0
                  ? 'Continue Learning'
                  : 'Start Learning'}
            </button>
          ) : (
            <button
              type="button"
              disabled={enrolling}
              onClick={handleEnroll}
              className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-3 rounded-xl shadow-sm transition cursor-pointer"
            >
              {enrolling
                ? 'Enrolling...'
                : user
                  ? 'Enroll for Free'
                  : 'Sign In to Enroll'}
            </button>
          )}

          {message.text && (
            <div
              className={`flex items-center gap-2 text-xs px-3 py-2.5 rounded-xl border ${
                message.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              {message.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{message.text}</span>
            </div>
          )}
        </div>
      </div>

      {/* Learning Objectives */}
      {course.objectives && (
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8">
          <div className="flex items-center gap-2 mb-3">
            <Target className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">What You&apos;ll Learn</h2>
          </div>
          <p className="text-sm text-slate-700 whitespace-pre-line leading-relaxed">
            {course.objectives}
          </p>
        </div>
      )}

      {/* Course Curriculum */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Course Curriculum</h2>
          <span className="text-xs font-medium text-slate-500">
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
                <div className="px-6 py-3.5 bg-slate-50 font-bold text-sm text-slate-900 flex items-center justify-between">
                  <span>
                    Module {mIdx + 1}: {mod.title}
                  </span>
                  <span className="text-xs font-medium text-slate-500">
                    {mod.lessons?.length || 0} lessons
                  </span>
                </div>

                <div className="divide-y divide-slate-100">
                  {mod.lessons?.map((lesson, lIdx) => {
                    const isDone = completedIds.includes(lesson.id);
                    return (
                      <div
                        key={lesson.id}
                        className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition"
                      >
                        <div className="flex items-center gap-3">
                          {isDone ? (
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          ) : canAccessLessons ? (
                            <PlayCircle className="w-4 h-4 text-blue-600 shrink-0" />
                          ) : (
                            <Lock className="w-4 h-4 text-slate-400 shrink-0" />
                          )}
                          <span className="text-sm font-medium text-slate-800">
                            {mIdx + 1}.{lIdx + 1} {lesson.title}
                          </span>
                        </div>

                        {canAccessLessons ? (
                          <Link
                            to={`/courses/${course.id}/lessons/${lesson.id}`}
                            className="text-xs font-semibold text-blue-600 hover:underline shrink-0"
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
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Terminal className="w-5 h-5 text-emerald-600" />
              <h2 className="text-lg font-bold text-slate-900">Coding Practice Exercises</h2>
            </div>
            <span className="text-xs font-medium text-slate-500">
              {exercises.filter((e) => e.is_passed).length} / {exercises.length} Passed
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {exercises.map((ex) => (
              <div
                key={ex.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition"
              >
                <div className="flex items-start gap-3">
                  {ex.is_passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                  ) : canAccessLessons ? (
                    <Terminal className="w-4 h-4 text-blue-600 shrink-0 mt-1" />
                  ) : (
                    <Lock className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{ex.title}</span>
                      <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">
                        {ex.exercise_type}
                      </span>
                      {ex.is_passed && (
                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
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
                    className="inline-flex items-center justify-center bg-slate-900 hover:bg-blue-600 text-white text-xs font-semibold px-4 py-2 rounded-xl transition shrink-0"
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
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-900">Quizzes &amp; Assessments</h2>
            </div>
            <span className="text-xs font-medium text-slate-500">
              {quizzes.filter((q) => q.has_passed).length} / {quizzes.length} Passed
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {quizzes.map((q) => (
              <div
                key={q.id}
                className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50/70 transition"
              >
                <div className="flex items-start gap-3">
                  {q.has_passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-1" />
                  ) : canAccessLessons ? (
                    <ClipboardList className="w-4 h-4 text-indigo-600 shrink-0 mt-1" />
                  ) : (
                    <Lock className="w-4 h-4 text-slate-400 shrink-0 mt-1" />
                  )}
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-slate-900">{q.title}</span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                        {q.question_count} Questions
                      </span>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        Pass: {q.passing_score}%
                      </span>
                      {q.time_limit_minutes && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">
                          {q.time_limit_minutes} min
                        </span>
                      )}
                      {q.best_score !== null && (
                        <span
                          className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                            q.has_passed
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-rose-100 text-rose-700'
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
                    className="inline-flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition shrink-0"
                  >
                    {q.has_passed ? 'Retake Quiz' : 'Take Quiz'}
                  </Link>
                ) : (
                  <span className="text-xs text-slate-400 shrink-0">Enroll to unlock</span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Course Certificate Section (ለተመዘገቡ ተማሪዎች) */}
      {progress?.isEnrolled && certStatus && (
        <div className="bg-linear-to-br from-blue-50 via-white to-amber-50 border border-blue-200 rounded-2xl shadow-sm p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-lg font-bold text-slate-900">
                QR-Verified Course Certificate
              </h2>
              <p className="text-sm text-slate-600">
                Complete all course lessons and pass all quizzes to unlock your official AB
                Education certificate.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-semibold">
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full ${
                    certStatus.lessons_done
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Lessons: {certStatus.completed_lessons} / {certStatus.total_lessons}
                </span>
                <span
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full ${
                    certStatus.quizzes_done
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Quizzes: {certStatus.passed_quizzes} / {certStatus.total_quizzes}
                </span>
              </div>
            </div>
          </div>

          <div className="shrink-0">
            {certStatus.certificate ? (
              <Link
                to={`/verify/${certStatus.certificate.certificate_code}`}
                className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm px-5 py-3 rounded-xl shadow-sm transition"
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
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm px-5 py-3 rounded-xl shadow-sm transition cursor-pointer"
              >
                <Award className="w-4 h-4" />
                {claimingCert ? 'Generating Certificate...' : 'Claim Your Certificate'}
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 bg-white border border-slate-200 px-4 py-2.5 rounded-xl">
                <Lock className="w-3.5 h-3.5" />
                Complete all requirements to unlock
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}