import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  XCircle,
  Send,
  Sparkles,
  History,
  AlertCircle,
  RotateCcw,
  Lightbulb,
  Eye,
  EyeOff,
  Bot,
} from 'lucide-react';
import api from '../api/axios';
import CodeEditor from '../components/CodeEditor';
import RefreshButton from '../components/RefreshButton';
import AiAssistantDrawer from '../components/AiAssistantDrawer';
import { evaluateExerciseLocally } from '../utils/exerciseEvaluator';

// ከ validation_rules ተነስቶ ለተማሪው ፍንጭ እና ምሳሌ መልስ (Example Solution) የሚያዘጋጅ ፋንክሽን
function buildExampleSolution(rules = []) {
  const htmlLines = [];
  const cssProps = [];
  const cssExtra = [];
  const jsLines = [];
  const hints = [];

  const tagRule = rules.find((r) => r.type === 'html_tag');
  const textRule = rules.find((r) => r.type === 'html_text');
  let combinedTagAndText = false;

  rules.forEach((rule) => {
    const type = rule.type || 'html_contains';
    const val = String(rule.value || '').trim();
    if (!val) return;

    switch (type) {
      case 'html_tag': {
        const cleanTag = val.replace(/[<>]/g, '');
        if (textRule && rule === tagRule) {
          htmlLines.push(`<${cleanTag}>${textRule.value}</${cleanTag}>`);
          combinedTagAndText = true;
        } else {
          htmlLines.push(`<${cleanTag}>Sample ${cleanTag}</${cleanTag}>`);
        }
        hints.push(`HTML: Add a <${cleanTag}>...</${cleanTag}> tag in index.html`);
        break;
      }
      case 'html_text': {
        if (!combinedTagAndText) {
          htmlLines.push(`<p>${val}</p>`);
        }
        hints.push(`HTML: Include the visible text "${val}" inside index.html`);
        break;
      }
      case 'html_attr': {
        htmlLines.push(
          `<div ${val.includes('=') ? `${val}"example"` : `${val}="example"`}>Content</div>`
        );
        hints.push(`HTML: Include the attribute "${val}" in an HTML element`);
        break;
      }
      case 'html_contains': {
        htmlLines.push(val);
        hints.push(`HTML: Include "${val}" in index.html`);
        break;
      }
      case 'css_property': {
        const defaultValue = val.toLowerCase().includes('color')
          ? '#2563EB'
          : val.toLowerCase() === 'display'
            ? 'flex'
            : val.toLowerCase().includes('padding') || val.toLowerCase().includes('margin')
              ? '12px'
              : 'inherit';
        cssProps.push(`  ${val}: ${defaultValue};`);
        hints.push(`CSS: Use the "${val}" property inside styles.css`);
        break;
      }
      case 'css_contains': {
        cssExtra.push(`  ${val.endsWith(';') ? val : `${val};`}`);
        hints.push(`CSS: Add "${val}" inside styles.css`);
        break;
      }
      case 'js_contains': {
        jsLines.push(val);
        hints.push(`JS: Include "${val}" inside script.js`);
        break;
      }
      case 'console_output': {
        jsLines.push(`console.log(${JSON.stringify(val)});`);
        hints.push(`JS: Log "${val}" using console.log() and click Run Code`);
        break;
      }
      default: {
        hints.push(`Include "${val}" in your code`);
      }
    }
  });

  const cssSelector = tagRule ? String(tagRule.value || 'body').replace(/[<>]/g, '') : 'body';
  const allCssLines = [...cssProps, ...cssExtra];
  const css =
    allCssLines.length > 0 ? `${cssSelector} {\n${allCssLines.join('\n')}\n}` : '';

  return {
    html: htmlLines.join('\n'),
    css,
    js: jsLines.join('\n'),
    hints,
  };
}

export default function Exercise() {
  const { id } = useParams();
  const refreshTimerRef = useRef(null);

  const [exercise, setExercise] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [justRefreshed, setJustRefreshed] = useState(false);
  const [error, setError] = useState('');
  const [aiOpen, setAiOpen] = useState(false);

  // የተማሪው የአሁኑ ኮድ፣ የ Console ውጤት እና JS Errors
  const [code, setCode] = useState({ html: '', css: '', js: '' });
  const [consoleOutput, setConsoleOutput] = useState('');
  const [consoleErrors, setConsoleErrors] = useState([]);
  const [jsNeedsRun, setJsNeedsRun] = useState(false);

  // Show Answer / Hint መክፈቻ
  const [answerShownForId, setAnswerShownForId] = useState(null);

  // CodeEditor ዳግም እንዲጫን
  const [editorSeed, setEditorSeed] = useState({
    html: '',
    css: '',
    js: '',
    version: 0,
  });

  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const applyExerciseData = (ex, subs) => {
    setExercise(ex);
    setSubmissions(subs);

    const latest = subs[0];
    const initialHtml = latest ? latest.submitted_html || '' : ex.starter_html || '';
    const initialCss = latest ? latest.submitted_css || '' : ex.starter_css || '';
    const initialJs = latest ? latest.submitted_js || '' : ex.starter_js || '';

    setCode({ html: initialHtml, css: initialCss, js: initialJs });
    setConsoleOutput('');
    setConsoleErrors([]);
    setJsNeedsRun(false);
    setEditorSeed((prev) => ({
      html: initialHtml,
      css: initialCss,
      js: initialJs,
      version: prev.version + 1,
    }));

    if (latest) {
      const passedCount = (latest.feedback || []).filter((f) => f.passed).length;
      setResult({
        status: latest.status,
        passed_count: passedCount,
        total_rules: (latest.feedback || []).length,
        feedback: latest.feedback || [],
        message:
          latest.status === 'passed'
            ? 'Last submission passed all checks!'
            : 'Last submission had checks that did not pass yet.',
        isOfficial: true,
      });
    } else {
      setResult(null);
    }

    setError('');
  };

  useEffect(() => {
    let isMounted = true;

    const loadExercise = async () => {
      try {
        const res = await api.get(`/exercises/${id}`);
        if (!isMounted) return;
        applyExerciseData(res.data.exercise, res.data.submissions || []);
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              'Unable to load this exercise. Make sure you are enrolled in the course.'
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadExercise();

    return () => {
      isMounted = false;
      if (refreshTimerRef.current) {
        window.clearTimeout(refreshTimerRef.current);
      }
    };
  }, [id]);

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    setJustRefreshed(false);
    const startedAt = Date.now();
    try {
      const res = await api.get(`/exercises/${id}`, { params: { _t: Date.now() } });
      const elapsed = Date.now() - startedAt;
      if (elapsed < 400) {
        await new Promise((resolve) => window.setTimeout(resolve, 400 - elapsed));
      }
      applyExerciseData(res.data.exercise, res.data.submissions || []);
      setJustRefreshed(true);
      if (refreshTimerRef.current) window.clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = window.setTimeout(() => setJustRefreshed(false), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to refresh exercise.');
    } finally {
      setRefreshing(false);
    }
  };

  // 1. ፈጣን የብራውዘር ሙከራ (HTML, CSS, JS + Error Checking)
  const handleQuickCheck = () => {
    if (!exercise) return;
    const evaluation = evaluateExerciseLocally(exercise.validation_rules || [], {
      html: code.html,
      css: code.css,
      js: code.js,
      consoleOutput,
      consoleErrors,
      jsNeedsRun,
    });
    setResult({
      ...evaluation,
      message:
        evaluation.status === 'passed'
          ? 'Local check passed! Click "Submit & Grade" to record your solution.'
          : 'Some checks are still failing. Review the checklist or ask the AI Tutor for a hint.',
      isOfficial: false,
    });
  };

  // 2. ይፋዊ Submit ወደ Backend (MySQL ላይ ይመዘገባል)
  const handleSubmit = async () => {
    if (!exercise) return;

    const localPreCheck = evaluateExerciseLocally(exercise.validation_rules || [], {
      html: code.html,
      css: code.css,
      js: code.js,
      consoleOutput,
      consoleErrors,
      jsNeedsRun,
    });

    if (code.js.trim().length > 0 && jsNeedsRun) {
      setResult({
        ...localPreCheck,
        message: 'You edited script.js — click "Run Code" first before submitting.',
        isOfficial: false,
      });
      return;
    }

    const syntaxFailure = localPreCheck.feedback.find(
      (f) => f.type === 'js_no_errors' && !f.passed
    );
    const errorsToSend =
      consoleErrors.length > 0
        ? consoleErrors
        : syntaxFailure
          ? [syntaxFailure.message]
          : [];

    setSubmitting(true);
    try {
      const res = await api.post(`/exercises/${exercise.id}/submit`, {
        submitted_html: code.html,
        submitted_css: code.css,
        submitted_js: code.js,
        console_output: consoleOutput,
        console_errors: errorsToSend,
      });

      setResult({
        status: res.data.status,
        passed_count: res.data.passed_count,
        total_rules: res.data.total_rules,
        feedback: res.data.feedback || [],
        message: res.data.message,
        isOfficial: true,
      });

      if (res.data.submission) {
        setSubmissions((prev) => [res.data.submission, ...prev].slice(0, 10));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit exercise.');
    } finally {
      setSubmitting(false);
    }
  };

  // 3. ቀድሞ የተላከ ኮድን መልሶ ወደ Editor መጫን
  const handleLoadSubmission = (sub) => {
    const nextHtml = sub.submitted_html || '';
    const nextCss = sub.submitted_css || '';
    const nextJs = sub.submitted_js || '';
    setCode({ html: nextHtml, css: nextCss, js: nextJs });
    setConsoleOutput('');
    setConsoleErrors([]);
    setJsNeedsRun(false);
    setEditorSeed((prev) => ({
      html: nextHtml,
      css: nextCss,
      js: nextJs,
      version: prev.version + 1,
    }));
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-slate-500">
        Loading practice workspace...
      </div>
    );
  }

  if (error || !exercise) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-yellow-100 dark:bg-yellow-400/20 text-yellow-700 dark:text-yellow-400">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Exercise Unavailable</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {error || 'Exercise not found.'}
        </p>
        <Link
          to="/courses"
          className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition"
        >
          Browse Courses
        </Link>
      </div>
    );
  }

  const defaultTab =
    exercise.exercise_type === 'javascript'
      ? 'js'
      : exercise.exercise_type === 'css'
        ? 'css'
        : 'html';

  const hasEverPassed = submissions.some((s) => s.status === 'passed');
  const showAnswer = answerShownForId === String(id);
  const exampleSolution = buildExampleSolution(exercise.validation_rules || []);

  const handleApplySolution = () => {
    const nextHtml = exampleSolution.html || '';
    const nextCss = exampleSolution.css || '';
    const nextJs = exampleSolution.js || '';
    setCode({ html: nextHtml, css: nextCss, js: nextJs });
    setConsoleOutput('');
    setConsoleErrors([]);
    setJsNeedsRun(false);
    setEditorSeed((prev) => ({
      html: nextHtml,
      css: nextCss,
      js: nextJs,
      version: prev.version + 1,
    }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Navigation Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1.5">
            <Link
              to={`/courses/${exercise.course_id}`}
              className="inline-flex items-center gap-1 hover:text-blue-600 dark:hover:text-yellow-400"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {exercise.course_title}
            </Link>
            {exercise.lesson_id && (
              <>
                <span>•</span>
                <Link
                  to={`/courses/${exercise.course_id}/lessons/${exercise.lesson_id}`}
                  className="text-blue-600 dark:text-yellow-400 hover:underline"
                >
                  Back to Lesson: {exercise.lesson_title}
                </Link>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
              {exercise.title}
            </h1>
            <span className="text-xs font-bold uppercase px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300">
              {exercise.exercise_type}
            </span>
            {hasEverPassed && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Completed
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons + AI Tutor + Working Refresh Button */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <RefreshButton
            onClick={handleRefresh}
            loading={refreshing}
            justRefreshed={justRefreshed}
          />

          <button
            type="button"
            onClick={() => setAiOpen(true)}
            className="inline-flex items-center gap-1.5 bg-[#122652] hover:bg-blue-900 text-white font-bold text-xs sm:text-sm px-3.5 py-2 rounded-xl transition cursor-pointer"
          >
            <Bot className="w-4 h-4 text-yellow-400" />
            AI Hint
          </button>

          <button
            type="button"
            onClick={() => setAnswerShownForId(showAnswer ? null : String(id))}
            className="inline-flex items-center gap-1.5 bg-yellow-400 hover:bg-yellow-300 text-slate-950 font-bold text-xs sm:text-sm px-3.5 py-2 rounded-xl transition cursor-pointer"
          >
            {showAnswer ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showAnswer ? 'Hide Answer' : 'Show Answer'}
          </button>

          <button
            type="button"
            onClick={handleQuickCheck}
            className="inline-flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-600 text-slate-800 dark:text-slate-100 font-bold text-xs sm:text-sm px-3.5 py-2 rounded-xl transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-yellow-500" />
            Quick Check
          </button>

          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-xs sm:text-sm px-4 py-2 rounded-xl transition cursor-pointer"
          >
            <Send className="w-4 h-4" />
            {submitting ? 'Grading...' : 'Submit & Grade'}
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Panel: Instructions + Checklist + Answer/Hint + History */}
        <div className="lg:col-span-4 space-y-5">
          {/* Task Instructions (Clean Borderless Card) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-3 dash-float-panel">
            <h2 className="text-sm font-bold uppercase tracking-wide text-blue-600 dark:text-yellow-400">
              Task Instructions
            </h2>
            <p className="text-sm text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
              {exercise.instructions}
            </p>
          </div>

          {/* Requirements & Grading Feedback (Clean Borderless Card) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-4 dash-float-panel">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wide text-slate-900 dark:text-white">
                Requirements Checklist
              </h2>
              {result && (
                <span
                  className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                    result.status === 'passed'
                      ? 'bg-emerald-100 dark:bg-emerald-950/60 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                      : 'bg-yellow-100 dark:bg-yellow-400/20 border-yellow-300 dark:border-yellow-500/40 text-slate-900 dark:text-yellow-300'
                  }`}
                >
                  {result.passed_count} / {result.total_rules} Passed
                </span>
              )}
            </div>

            {result && (
              <div
                className={`text-xs font-medium px-3.5 py-2.5 rounded-xl border ${
                  result.status === 'passed'
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-200'
                    : 'bg-yellow-50 dark:bg-yellow-400/15 border-yellow-400 text-slate-900 dark:text-yellow-200'
                }`}
              >
                {result.message}
              </div>
            )}

            <ul className="space-y-2.5">
              {(result ? result.feedback : exercise.validation_rules || []).map((item, idx) => {
                const hasResult = Boolean(result);
                const passed = hasResult && item.passed;
                return (
                  <li
                    key={idx}
                    className={`flex items-start gap-2.5 text-xs p-3 rounded-xl border ${
                      !hasResult
                        ? 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200'
                        : passed
                          ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200'
                          : 'bg-yellow-50 dark:bg-yellow-400/15 border-yellow-400 text-slate-900 dark:text-yellow-100'
                    }`}
                  >
                    {!hasResult ? (
                      <span className="w-4 h-4 rounded-full bg-blue-600 text-white font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                    ) : passed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-yellow-600 dark:text-yellow-400 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-0.5">
                      <p className="leading-snug font-medium">
                        {item.message || `${item.type}: ${item.value || item.expected}`}
                      </p>
                      {hasResult && !passed && (item.expected || item.value) && (
                        <p className="text-[11px] opacity-80">
                          Expected:{' '}
                          <code className="font-mono font-bold">
                            {item.expected || item.value}
                          </code>
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Show Answer / Hints Panel */}
          {showAnswer && (
            <div className="bg-white dark:bg-slate-900 border border-yellow-400 rounded-2xl shadow-xs p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <Lightbulb className="w-4 h-4 text-yellow-500" />
                  <span>Hints &amp; Example Answer</span>
                </div>
                <button
                  type="button"
                  onClick={handleApplySolution}
                  className="text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg transition cursor-pointer"
                >
                  Load into Editor
                </button>
              </div>

              <ul className="list-disc pl-4 space-y-1 text-xs text-slate-700 dark:text-slate-200">
                {exampleSolution.hints.map((hint, idx) => (
                  <li key={idx}>{hint}</li>
                ))}
              </ul>

              <div className="space-y-2.5">
                {exampleSolution.html && (
                  <div className="rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700">
                    <div className="bg-blue-900 text-yellow-400 text-[11px] font-mono font-bold px-3 py-1">
                      index.html
                    </div>
                    <pre className="bg-slate-950 text-white p-3 text-xs font-mono overflow-x-auto">
                      <code>{exampleSolution.html}</code>
                    </pre>
                  </div>
                )}
                {exampleSolution.css && (
                  <div className="rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700">
                    <div className="bg-blue-900 text-white text-[11px] font-mono font-bold px-3 py-1">
                      styles.css
                    </div>
                    <pre className="bg-slate-950 text-white p-3 text-xs font-mono overflow-x-auto">
                      <code>{exampleSolution.css}</code>
                    </pre>
                  </div>
                )}
                {exampleSolution.js ? (
                  <div className="rounded-xl overflow-hidden border border-slate-300 dark:border-slate-700">
                    <div className="bg-blue-900 text-yellow-400 text-[11px] font-mono font-bold px-3 py-1">
                      script.js
                    </div>
                    <pre className="bg-slate-950 text-white p-3 text-xs font-mono overflow-x-auto">
                      <code>{exampleSolution.js}</code>
                    </pre>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-600 dark:text-slate-400 italic">
                    Note: No JavaScript rule is required for this exercise (leave script.js empty or
                    make sure any JS you write has zero errors).
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Submission History */}
          {submissions.length > 0 && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-3 dash-float-panel">
              <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <History className="w-4 h-4 text-blue-600 dark:text-yellow-400" />
                <span>Recent Submissions ({submissions.length})</span>
              </div>

              <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                {submissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`font-bold uppercase px-2 py-0.5 rounded-full text-[10px] ${
                          sub.status === 'passed'
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                            : 'bg-yellow-100 dark:bg-yellow-400/20 text-slate-900 dark:text-yellow-300'
                        }`}
                      >
                        {sub.status}
                      </span>
                      <span className="text-slate-500 dark:text-slate-400 truncate">
                        {new Date(sub.submitted_at).toLocaleString()}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleLoadSubmission(sub)}
                      className="inline-flex items-center gap-1 text-blue-600 dark:text-yellow-400 hover:underline font-bold shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Load
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Panel: Monaco Code Editor + Live Preview + Console */}
        <div className="lg:col-span-8">
          <CodeEditor
            key={`${exercise.id}-${editorSeed.version}`}
            title={`Exercise Sandbox — ${exercise.title}`}
            initialHtml={editorSeed.html}
            initialCss={editorSeed.css}
            initialJs={editorSeed.js}
            defaultTab={defaultTab}
            height="430px"
            onCodeChange={setCode}
            onConsoleChange={setConsoleOutput}
            onConsoleErrorChange={setConsoleErrors}
            onJsDirtyChange={setJsNeedsRun}
          />
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2.5">
            Tip: Whenever you write or edit JavaScript in{' '}
            <code className="font-mono">script.js</code>, click{' '}
            <strong className="text-slate-700 dark:text-slate-200">Run Code</strong> before clicking{' '}
            <strong className="text-slate-700 dark:text-slate-200">Submit &amp; Grade</strong>.
          </p>
        </div>
      </div>

      {/* Hint-First AI Coding Tutor (Reads live code & console errors without spoiling the full solution) */}
      <AiAssistantDrawer
        key={`exercise-ai-${exercise.id}`}
        isOpen={aiOpen}
        onClose={() => setAiOpen(false)}
        title="AI Coding Hint Tutor"
        subtitle={exercise.title}
        badgeText="Hint Mode"
        endpoint="/ai/tutor"
        contextPayload={{
          mode: 'exercise',
          courseTitle: exercise.course_title || '',
          lessonTitle: exercise.lesson_title || '',
          exerciseTitle: exercise.title || '',
          exerciseInstructions: exercise.instructions || '',
          code,
          consoleErrors,
        }}
        quickPrompts={[
          'Give me a hint to get started',
          'Why is my current code failing?',
          'Explain any errors in my code',
        ]}
        welcomeMessage={`I can see your current code and instructions for "${exercise.title}". Ask for a hint or help debugging — I'll guide you step by step without spoiling the full answer!`}
      />
    </div>
  );
}