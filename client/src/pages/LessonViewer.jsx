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
  Sparkles,
} from 'lucide-react';
import api from '../api/axios';
import CodeEditor from '../components/CodeEditor';
import AiAssistantDrawer from '../components/AiAssistantDrawer';

export default function LessonViewer() {
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [lesson, setLesson] = useState(null);
  const [relatedExercises, setRelatedExercises] = useState([]);
  const [completedIds, setCompletedIds] = useState([]);
  const [openSandboxLessonId, setOpenSandboxLessonId] = useState(null);
  const [aiOpen, setAiOpen] = useState(false);
  const [sandboxState, setSandboxState] = useState({
    lessonId: null,
    code: { html: '', css: '', js: '' },
    errors: [],
  });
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

  const handleSandboxCodeChange = (nextCode) => {
    setSandboxState((prev) => ({
      lessonId: String(lessonId),
      code: nextCode,
      errors: prev.lessonId === String(lessonId) ? prev.errors : [],
    }));
  };

  const handleSandboxErrorChange = (nextErrors) => {
    setSandboxState((prev) => ({
      lessonId: String(lessonId),
      code:
        prev.lessonId === String(lessonId)
          ? prev.code
          : {
              html: lesson?.starter_html || '',
              css: lesson?.starter_css || '',
              js: lesson?.starter_js || '',
            },
      errors: nextErrors || [],
    }));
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
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-yellow-100 dark:bg-yellow-400/20 text-yellow-700 dark:text-yellow-400">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Access Restricted</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {error || 'Lesson not found.'}
        </p>
        <Link
          to={`/courses/${courseId}`}
          className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition"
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

  const activeSandboxCode =
    sandboxState.lessonId === String(lessonId)
      ? sandboxState.code
      : {
          html: lesson.starter_html || '',
          css: lesson.starter_css || '',
          js: lesson.starter_js || '',
        };
  const activeSandboxErrors =
    sandboxState.lessonId === String(lessonId) ? sandboxState.errors : [];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid lg:grid-cols-12 gap-6">
      {/* Left Sidebar: Course Curriculum */}
      <aside className="lg:col-span-4 xl:col-span-3 space-y-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-5 space-y-3 dash-float-panel">
          <Link
            to={`/courses/${courseId}`}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-yellow-400 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Course Overview
          </Link>
          <h2 className="font-bold text-slate-900 dark:text-white text-sm leading-snug">
            {course?.title}
          </h2>

          {/* Flat Progress Bar */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs font-semibold">
              <span className="text-slate-600 dark:text-slate-300">Progress</span>
              <span
                className={`font-bold ${
                  progressPercent === 100
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-blue-600 dark:text-yellow-400'
                }`}
              >
                {progressPercent}%
              </span>
            </div>
            <div className="w-full h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  progressPercent === 100 ? 'bg-emerald-500' : 'bg-blue-600'
                }`}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden max-h-[65vh] overflow-y-auto dash-float-panel">
          {course?.modules?.map((mod, mIdx) => (
            <div
              key={mod.id}
              className="border-b border-slate-100 dark:border-slate-800 last:border-b-0"
            >
              <div className="px-4 py-2.5 bg-slate-50 dark:bg-slate-800 text-xs font-bold text-slate-800 dark:text-yellow-300 uppercase tracking-wide">
                {mIdx + 1}. {mod.title}
              </div>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {mod.lessons?.map((item) => {
                  const isActive = String(item.id) === String(lessonId);
                  const done = completedIds.includes(item.id);
                  return (
                    <Link
                      key={item.id}
                      to={`/courses/${courseId}/lessons/${item.id}`}
                      className={`px-4 py-3 flex items-center gap-2.5 text-xs font-medium transition ${
                        isActive
                          ? 'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-yellow-300 font-bold border-l-4 border-blue-600 dark:border-yellow-400'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-blue-50/50 dark:hover:bg-slate-800/60'
                      }`}
                    >
                      {done ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-4 h-4 text-slate-300 dark:text-slate-600 shrink-0" />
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
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 sm:p-8 space-y-6 dash-float-panel">
          {/* Lesson Header + AI Tutor Button */}
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-5">
            <div>
              <span className="text-xs font-bold uppercase tracking-wide text-blue-600 dark:text-yellow-400">
                {lesson.module_title}
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                {lesson.title}
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setAiOpen(true)}
                className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold px-3.5 py-2.5 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 transition cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Ask AI Tutor</span>
              </button>

              <button
                type="button"
                disabled={toggling}
                onClick={handleToggleComplete}
                className={`inline-flex items-center gap-2 text-xs sm:text-sm font-semibold px-4 py-2.5 rounded-xl transition cursor-pointer ${
                  isCompleted
                    ? 'bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-900/60'
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {isCompleted ? 'Completed' : 'Mark as Complete'}
              </button>
            </div>
          </div>

          {/* Lesson Reading Content */}
          <div className="text-slate-700 dark:text-slate-200 text-sm sm:text-base leading-relaxed whitespace-pre-line">
            {lesson.content}
          </div>

          {/* Interactive Try-It-Yourself Code Sandbox */}
          <div className="border-t border-slate-200/80 dark:border-slate-800 pt-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Code2 className="w-4 h-4 text-blue-600 dark:text-yellow-400" />
                <span>Try it Yourself — Live Code Sandbox</span>
              </div>

              <div className="flex items-center gap-2">
                {showSandbox && (
                  <button
                    type="button"
                    onClick={() => setAiOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-yellow-300 hover:bg-blue-100 dark:hover:bg-slate-800 transition cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
                    Explain / Debug Code
                  </button>
                )}

                {!hasStarterCode && !showSandbox && (
                  <button
                    type="button"
                    onClick={() => setOpenSandboxLessonId(String(lessonId))}
                    className="inline-flex items-center gap-1.5 text-xs font-bold bg-yellow-400 hover:bg-yellow-300 text-slate-950 px-3.5 py-2 rounded-xl transition cursor-pointer"
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    Open Practice Sandbox
                  </button>
                )}
              </div>
            </div>

            {showSandbox && (
              <CodeEditor
                key={lesson.id}
                title={`Try it Yourself — ${lesson.title}`}
                initialHtml={
                  lesson.starter_html ||
                  '<!-- Try writing HTML here -->\n<h2>Hello, AB Education!</h2>'
                }
                initialCss={
                  lesson.starter_css || '/* Style your output */\nh2 { color: #2563EB; }'
                }
                initialJs={
                  lesson.starter_js || "// Write JavaScript here\nconsole.log('Sandbox ready!');"
                }
                height="320px"
                onCodeChange={handleSandboxCodeChange}
                onConsoleErrorChange={handleSandboxErrorChange}
              />
            )}
          </div>

          {/* Related Practice Exercises */}
          {relatedExercises.length > 0 && (
            <div className="border-t border-slate-200/80 dark:border-slate-800 pt-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Terminal className="w-4 h-4 text-blue-600 dark:text-yellow-400" />
                <span>Practice Exercises for This Lesson</span>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {relatedExercises.map((ex) => (
                  <Link
                    key={ex.id}
                    to={`/exercises/${ex.id}`}
                    className="flex items-center justify-between gap-3 bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-600 dark:hover:border-yellow-400 rounded-xl p-4 transition"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
                          {ex.exercise_type}
                        </span>
                        {ex.is_passed && (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300">
                            <CheckCircle2 className="w-3 h-3" />
                            Passed
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-bold text-slate-900 dark:text-white mt-1 truncate">
                        {ex.title}
                      </p>
                    </div>
                    <span className="text-xs font-bold text-blue-600 dark:text-yellow-400 shrink-0">
                      Practice →
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Attached Materials — በ AB Education Viewer + Favicon ይከፈታል */}
          {lesson.materials?.length > 0 && (
            <div className="border-t border-slate-200/80 dark:border-slate-800 pt-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <Paperclip className="w-4 h-4 text-yellow-500" />
                <span>Downloadable Resources &amp; Materials</span>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {lesson.materials.map((mat) => (
                  <Link
                    key={mat.id}
                    to={`/materials/${mat.id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between bg-slate-50 dark:bg-slate-800/60 hover:bg-blue-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:border-blue-600 dark:hover:border-yellow-400 rounded-xl px-4 py-3 text-sm transition"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-medium text-slate-800 dark:text-slate-100 truncate">
                        {mat.title}
                      </span>
                      {mat.file_type && (
                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-yellow-300 shrink-0">
                          {mat.file_type}
                        </span>
                      )}
                    </div>
                    <ExternalLink className="w-4 h-4 text-blue-600 dark:text-yellow-400 shrink-0 ml-2" />
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Bottom Navigation: Previous & Next Lesson */}
          <div className="border-t border-slate-200/80 dark:border-slate-800 pt-6 flex items-center justify-between gap-4">
            {prevLesson ? (
              <button
                type="button"
                onClick={() => navigate(`/courses/${courseId}/lessons/${prevLesson.id}`)}
                className="inline-flex items-center gap-2 text-sm font-bold text-slate-700 dark:text-slate-200 hover:text-blue-600 dark:hover:text-yellow-400 bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 px-4 py-2.5 rounded-xl transition cursor-pointer"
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
                className="inline-flex items-center gap-2 text-sm font-bold bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl transition cursor-pointer"
              >
                Next Lesson
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <Link
                to={`/courses/${courseId}`}
                className="inline-flex items-center gap-2 text-sm font-bold bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-200 dark:hover:bg-emerald-900/60 text-emerald-800 dark:text-emerald-200 px-5 py-2.5 rounded-xl transition"
              >
                Finish Course Overview
              </Link>
            )}
          </div>
        </div>
      </main>

      {/* Context-Aware Lesson AI Coding Tutor */}
      <AiAssistantDrawer
        key={`lesson-ai-${lesson.id}`}
        isOpen={aiOpen}
        onClose={() => setAiOpen(false)}
        title="AI Coding Tutor"
        subtitle={lesson.title}
        endpoint="/ai/tutor"
        contextPayload={{
          mode: 'lesson',
          courseTitle: course?.title || '',
          lessonTitle: lesson.title || '',
          lessonContent: lesson.content || '',
          code: activeSandboxCode,
          consoleErrors: activeSandboxErrors,
        }}
        quickPrompts={[
          'Explain this lesson simply',
          'Give me a practical example',
          'Explain the starter code',
          'Quiz me with 1 quick question',
        ]}
        welcomeMessage={`Hi! I'm your AB Education AI Tutor for "${lesson.title}". Ask me to simplify any concept, explain the sandbox code, or give you a real-world example.`}
      />
    </div>
  );
}