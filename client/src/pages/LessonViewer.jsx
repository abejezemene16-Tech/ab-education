import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  Code2,
  Paperclip,
  ExternalLink,
  AlertCircle,
  Terminal,
} from 'lucide-react';
import api from '../api/axios';
import CodeEditor from '../components/CodeEditor';

export default function LessonViewer() {
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [lesson, setLesson] = useState(null);
  const [relatedExercises, setRelatedExercises] = useState([]);
  const [completedIds, setCompletedIds] = useState([]);
  const [openSandboxLessonId, setOpenSandboxLessonId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadLessonPage = async () => {
      try {
        const [courseRes, lessonRes, progressRes, exercisesRes] = await Promise.all([
          api.get(`/courses/${courseId}`),
          api.get(`/lessons/${lessonId}`),
          api.get(`/progress/course/${courseId}`),
          api.get(`/exercises/lesson/${lessonId}`).catch(() => ({ data: { exercises: [] } })),
        ]);
        if (!isMounted) return;

        setCourse(courseRes.data.course);
        setLesson(lessonRes.data.lesson);
        setCompletedIds(progressRes.data.completed_lesson_ids || []);
        setRelatedExercises(exercisesRes.data.exercises || []);
        setError('');
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              'Unable to load this lesson. Make sure you are enrolled in the course.'
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadLessonPage();

    return () => {
      isMounted = false;
    };
  }, [courseId, lessonId]);

  const allLessons = course?.modules?.flatMap((m) => m.lessons || []) || [];
  const currentIndex = allLessons.findIndex((l) => String(l.id) === String(lessonId));
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < allLessons.length - 1
      ? allLessons[currentIndex + 1]
      : null;

  const isCompleted = completedIds.includes(Number(lessonId));
  const progressPercent =
    allLessons.length > 0 ? Math.round((completedIds.length / allLessons.length) * 100) : 0;

  const handleToggleComplete = async () => {
    setToggling(true);
    const nextState = !isCompleted;
    try {
      await api.post(`/progress/lesson/${lessonId}/complete`, {
        is_completed: nextState,
      });
      setCompletedIds((prev) =>
        nextState
          ? [...new Set([...prev, Number(lessonId)])]
          : prev.filter((id) => id !== Number(lessonId))
      );
      setLesson((prev) => (prev ? { ...prev, is_completed: nextState } : prev));
    } catch {
      setError('Failed to update completion status.');
    } finally {
      setToggling(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-slate-500">
        Loading lesson...
      </div>
    );
  }

  if (error || !lesson) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-red-100 text-red-600">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900">Access Restricted</h2>
        <p className="text-sm text-slate-600">{error || 'Lesson not found.'}</p>
        <Link
          to={`/courses/${courseId}`}
          className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition"
        >
          Go to Course Page
        </Link>
      </div>
    );
  }

  const hasStarterCode = Boolean(
    lesson.starter_html || lesson.starter_css || lesson.starter_js
  );
  const showSandbox = hasStarterCode || openSandboxLessonId === String(lessonId);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid lg:grid-cols-12 gap-6">
      {/* Left Sidebar: Course Curriculum */}
      <aside className="lg:col-span-4 xl:col-span-3 space-y-4">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-5 space-y-3">
          <Link
            to={`/courses/${courseId}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Course Overview
          </Link>
          <h2 className="font-bold text-slate-900 text-sm leading-snug">{course?.title}</h2>

          {/* Progress Bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-600">Progress</span>
              <span className="text-blue-600">{progressPercent}%</span>
            </div>
            <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden max-h-[65vh] overflow-y-auto">
          {course?.modules?.map((mod, mIdx) => (
            <div key={mod.id} className="border-b border-slate-100 last:border-b-0">
              <div className="px-4 py-2.5 bg-slate-50 text-xs font-bold text-slate-700 uppercase tracking-wide">
                {mIdx + 1}. {mod.title}
              </div>
              <div className="divide-y divide-slate-100">
                {mod.lessons?.map((item) => {
                  const isActive = String(item.id) === String(lessonId);
                  const done = completedIds.includes(item.id);
                  return (
                    <Link
                      key={item.id}
                      to={`/courses/${courseId}/lessons/${item.id}`}
                      className={`px-4 py-3 flex items-center gap-2.5 text-xs font-medium transition ${
                        isActive
                          ? 'bg-blue-50 text-blue-700 font-semibold border-l-4 border-blue-600'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-300 shrink-0" />
                      )}
                      <span className="line-clamp-2">{item.title}</span>
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="lg:col-span-8 xl:col-span-9 space-y-6">
        <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8 space-y-6">
          {/* Lesson Header */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200 pb-5">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wide text-amber-600">
                {lesson.module_title}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                {lesson.title}
              </h1>
            </div>

            <button
              type="button"
              disabled={toggling}
              onClick={handleToggleComplete}
              className={`inline-flex items-center gap-2 text-sm font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer shrink-0 ${
                isCompleted
                  ? 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200'
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {isCompleted ? 'Completed' : 'Mark as Complete'}
            </button>
          </div>

          {/* Lesson Reading Content */}
          <div className="text-slate-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
            {lesson.content}
          </div>

          {/* Interactive Try-It-Yourself Code Sandbox */}
          <div className="border-t border-slate-200 pt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Code2 className="w-4 h-4 text-blue-600" />
                <span>Try it Yourself — Live Code Sandbox</span>
              </div>

              {!hasStarterCode && !showSandbox && (
                <button
                  type="button"
                  onClick={() => setOpenSandboxLessonId(String(lessonId))}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white px-3.5 py-2 rounded-xl transition cursor-pointer"
                >
                  <Terminal className="w-3.5 h-3.5" />
                  Open Practice Sandbox
                </button>
              )}
            </div>

            {showSandbox && (
              <CodeEditor
                key={lesson.id}
                title={`Try it Yourself — ${lesson.title}`}
                initialHtml={lesson.starter_html || '<!-- Try writing HTML here -->\n<h2>Hello, AB Education!</h2>'}
                initialCss={lesson.starter_css || '/* Style your output */\nh2 { color: #2563EB; }'}
                initialJs={lesson.starter_js || "// Write JavaScript here\nconsole.log('Sandbox ready!');"}
                height="320px"
              />
            )}
          </div>

          {/* Related Practice Exercises */}
          {relatedExercises.length > 0 && (
            <div className="border-t border-slate-200 pt-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Terminal className="w-4 h-4 text-emerald-600" />
                <span>Practice Exercises for This Lesson</span>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {relatedExercises.map((ex) => (
                  <Link
                    key={ex.id}
                    to={`/exercises/${ex.id}`}
                    className="flex items-center justify-between gap-3 bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl p-4 transition"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">
                          {ex.exercise_type}
                        </span>
                        {ex.is_passed && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Passed
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-bold text-slate-900 mt-1 truncate">{ex.title}</p>
                    </div>
                    <span className="text-xs font-semibold text-blue-600 shrink-0">
                      Practice →
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Attached Materials — በ AB Education Viewer + Favicon ይከፈታል */}
          {lesson.materials?.length > 0 && (
            <div className="border-t border-slate-200 pt-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                <Paperclip className="w-4 h-4 text-amber-600" />
                <span>Downloadable Resources &amp; Materials</span>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {lesson.materials.map((mat) => (
                  <Link
                    key={mat.id}
                    to={`/materials/${mat.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 rounded-xl px-4 py-3 text-sm transition"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-medium text-slate-800 truncate">{mat.title}</span>
                      {mat.file_type && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-700 shrink-0">
                          {mat.file_type}
                        </span>
                      )}
                    </div>
                    <ExternalLink className="w-4 h-4 text-blue-600 shrink-0 ml-2" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Navigation: Previous & Next Lesson */}
          <div className="border-t border-slate-200 pt-6 flex items-center justify-between gap-4">
            {prevLesson ? (
              <button
                type="button"
                onClick={() => navigate(`/courses/${courseId}/lessons/${prevLesson.id}`)}
                className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-blue-600 bg-slate-100 hover:bg-slate-200 px-4 py-2.5 rounded-xl transition cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                Previous
              </button>
            ) : (
              <div />
            )}

            {nextLesson ? (
              <button
                type="button"
                onClick={() => navigate(`/courses/${courseId}/lessons/${nextLesson.id}`)}
                className="inline-flex items-center gap-2 text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl shadow-sm transition cursor-pointer"
              >
                Next Lesson
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <Link
                to={`/courses/${courseId}`}
                className="inline-flex items-center gap-2 text-sm font-semibold bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl shadow-sm transition"
              >
                Finish Course Overview
              </Link>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}