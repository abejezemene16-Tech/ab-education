import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Clock,
  CheckCircle2,
  XCircle,
  Award,
  RotateCcw,
  HelpCircle,
  AlertCircle,
  History,
  Send,
  Sparkles,
  Loader2,
} from 'lucide-react';
import api from '../api/axios';
import RefreshButton from '../components/RefreshButton';

function formatTimer(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

const TYPE_LABELS = {
  mcq: 'Multiple Choice',
  true_false: 'True / False',
  short_answer: 'Short Answer',
};

export default function Quiz() {
  const { id } = useParams();

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [justRefreshed, setJustRefreshed] = useState(false);
  const [error, setError] = useState('');

  // የተማሪው መልሶች ({ [questionId]: "selected answer" })
  const [answers, setAnswers] = useState({});
  const [startedAt, setStartedAt] = useState(null);
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  // Post-Submission AI Mistake Explainer State (Strictly after exam submission)
  const [aiExplanations, setAiExplanations] = useState({});
  const [aiLoadingId, setAiLoadingId] = useState(null);
  const [aiErrors, setAiErrors] = useState({});

  const submitRef = useRef(null);
  const autoSubmittedRef = useRef(false);
  const refreshTimerRef = useRef(null);

  useEffect(() => {
    let isMounted = true;

    const loadQuiz = async () => {
      try {
        const res = await api.get(`/quizzes/${id}`);
        if (!isMounted) return;

        const q = res.data.quiz;
        const qs = res.data.questions || [];
        const pastAttempts = res.data.attempts || [];

        setQuiz(q);
        setQuestions(qs);
        setAttempts(pastAttempts);
        setAnswers({});
        setResult(null);
        setAiExplanations({});
        setAiLoadingId(null);
        setAiErrors({});
        setStartedAt(new Date().toISOString());
        autoSubmittedRef.current = false;

        if (q.time_limit_minutes && qs.length > 0) {
          setSecondsLeft(Number(q.time_limit_minutes) * 60);
        } else {
          setSecondsLeft(null);
        }

        setError('');
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              'Unable to load this quiz. Make sure you are enrolled in the course.'
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadQuiz();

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
    const started = Date.now();
    try {
      const res = await api.get(`/quizzes/${id}`, { params: { _t: Date.now() } });
      const elapsed = Date.now() - started;
      if (elapsed < 400) {
        await new Promise((resolve) => window.setTimeout(resolve, 400 - elapsed));
      }
      setQuiz(res.data.quiz);
      setQuestions(res.data.questions || []);
      setAttempts(res.data.attempts || []);
      setJustRefreshed(true);
      if (refreshTimerRef.current) window.clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = window.setTimeout(() => setJustRefreshed(false), 2000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to refresh quiz data.');
    } finally {
      setRefreshing(false);
    }
  };

  const handleSelectAnswer = (questionId, value) => {
    if (result) return;
    setAnswers((prev) => ({ ...prev, [questionId]: value }));
  };

  const handleSubmit = async (isAutoSubmit = false) => {
    if (!quiz || submitting || result) return;

    const answeredCount = questions.filter(
      (q) => String(answers[q.id] || '').trim().length > 0
    ).length;
    if (!isAutoSubmit && answeredCount < questions.length) {
      const proceed = window.confirm(
        `You answered ${answeredCount} of ${questions.length} questions. Submit anyway?`
      );
      if (!proceed) return;
    }

    setSubmitting(true);
    try {
      const payload = {
        started_at: startedAt,
        answers: questions.map((q) => ({
          question_id: q.id,
          selected_answer: answers[q.id] || '',
        })),
      };

      const res = await api.post(`/quizzes/${quiz.id}/submit`, payload);
      setResult({
        message: res.data.message,
        attempt: res.data.attempt,
        results: res.data.results || [],
        timedOut: isAutoSubmit,
      });

      if (res.data.attempt) {
        setAttempts((prev) => [res.data.attempt, ...prev].slice(0, 10));
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit quiz.');
    } finally {
      setSubmitting(false);
    }
  };

  useEffect(() => {
    submitRef.current = handleSubmit;
  });

  const timerActive = Boolean(
    quiz?.time_limit_minutes && !result && !loading && questions.length > 0
  );

  // Countdown Timer (በየሰከንዱ 1 ይቀንሳል)
  useEffect(() => {
    if (!timerActive) return;

    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev === null) return null;
        return prev > 0 ? prev - 1 : 0;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timerActive]);

  // ሰዓቱ 00:00 ሲደርስ በራሱ Submit ያደርጋል
  useEffect(() => {
    if (secondsLeft === 0 && timerActive && !autoSubmittedRef.current) {
      autoSubmittedRef.current = true;
      const timer = setTimeout(() => {
        if (submitRef.current) submitRef.current(true);
      }, 0);
      return () => clearTimeout(timer);
    }
  }, [secondsLeft, timerActive]);

  const handleRetake = () => {
    setAnswers({});
    setResult(null);
    setAiExplanations({});
    setAiLoadingId(null);
    setAiErrors({});
    setStartedAt(new Date().toISOString());
    autoSubmittedRef.current = false;
    if (quiz?.time_limit_minutes && questions.length > 0) {
      setSecondsLeft(Number(quiz.time_limit_minutes) * 60);
    } else {
      setSecondsLeft(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleExplainQuestion = async (item) => {
    if (!quiz || aiLoadingId === item.question_id) return;
    setAiLoadingId(item.question_id);
    setAiErrors((prev) => ({ ...prev, [item.question_id]: '' }));

    try {
      const res = await api.post('/ai/explain-quiz', {
        quizTitle: quiz.title,
        questionText: item.question_text,
        studentAnswer: item.selected_answer || '',
        correctAnswer: item.correct_answer,
        isCorrect: Boolean(item.is_correct),
      });
      setAiExplanations((prev) => ({
        ...prev,
        [item.question_id]: res.data.explanation || 'No explanation generated.',
      }));
    } catch (err) {
      setAiErrors((prev) => ({
        ...prev,
        [item.question_id]:
          err.response?.data?.message || 'Unable to generate AI explanation right now.',
      }));
    } finally {
      setAiLoadingId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-slate-500">
        Loading quiz...
      </div>
    );
  }

  if (error || !quiz) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-yellow-100 dark:bg-yellow-400/20 text-yellow-700 dark:text-yellow-400">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Quiz Unavailable</h2>
        <p className="text-sm text-slate-600 dark:text-slate-300">
          {error || 'Quiz not found.'}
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

  const answeredCount = questions.filter(
    (q) => String(answers[q.id] || '').trim().length > 0
  ).length;
  const bestScore =
    attempts.length > 0 ? Math.max(...attempts.map((a) => Number(a.score || 0))) : null;
  const hasEverPassed = attempts.some((a) => a.passed);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to={`/courses/${quiz.course_id}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-yellow-400 mb-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to {quiz.course_title}
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              {quiz.title}
            </h1>
            {hasEverPassed && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Passed
              </span>
            )}
          </div>
          {quiz.description && (
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1 max-w-2xl">
              {quiz.description}
            </p>
          )}
        </div>

        {/* Right Controls: Refresh Button + Countdown Timer Badge */}
        <div className="flex items-center gap-2.5 shrink-0 self-start">
          <RefreshButton
            onClick={handleRefresh}
            loading={refreshing}
            justRefreshed={justRefreshed}
          />

          {secondsLeft !== null && !result && (
            <div
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border font-mono text-sm font-bold ${
                secondsLeft <= 60
                  ? 'bg-yellow-400 border-yellow-500 text-slate-950 animate-pulse'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white shadow-xs'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{formatTimer(secondsLeft)}</span>
            </div>
          )}
        </div>
      </div>

      {/* Quiz Meta Summary Strip (Clean Borderless Card) */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs px-5 py-3.5 flex flex-wrap items-center justify-between gap-4 text-xs font-medium text-slate-600 dark:text-slate-300 dash-float-panel">
        <div className="flex flex-wrap items-center gap-5">
          <span>
            Questions: <strong className="text-slate-900 dark:text-white">{questions.length}</strong>
          </span>
          <span>
            Passing Score:{' '}
            <strong className="text-blue-600 dark:text-yellow-400">{quiz.passing_score}%</strong>
          </span>
          <span>
            Time Limit:{' '}
            <strong className="text-slate-900 dark:text-white">
              {quiz.time_limit_minutes ? `${quiz.time_limit_minutes} minutes` : 'No time limit'}
            </strong>
          </span>
        </div>

        {bestScore !== null && (
          <span>
            Your Best Score:{' '}
            <strong
              className={
                hasEverPassed
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-yellow-600 dark:text-yellow-300'
              }
            >
              {bestScore}%
            </strong>
          </span>
        )}
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Main Quiz / Result Column */}
        <div className="lg:col-span-8 space-y-5">
          {questions.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-10 text-center space-y-2">
              <HelpCircle className="w-10 h-10 text-blue-600 dark:text-yellow-400 mx-auto" />
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                No questions yet
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                The instructor has not added questions to this quiz yet.
              </p>
            </div>
          ) : result ? (
            /* ==========================================
               GRADED RESULTS & QUESTION REVIEW VIEW (WITH POST-EXAM AI EXPLAINER)
               ========================================== */
            <div className="space-y-5">
              {/* Score Banner */}
              <div
                className={`rounded-2xl border p-6 sm:p-8 shadow-xs space-y-4 ${
                  result.attempt.passed
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
                    : 'bg-yellow-50 dark:bg-yellow-400/15 border-yellow-400'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    {result.attempt.passed ? (
                      <Award className="w-10 h-10 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    ) : (
                      <XCircle className="w-10 h-10 text-yellow-600 dark:text-yellow-400 shrink-0" />
                    )}
                    <div>
                      <span
                        className={`text-xs font-bold uppercase tracking-wide ${
                          result.attempt.passed
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-slate-900 dark:text-yellow-300'
                        }`}
                      >
                        {result.attempt.passed ? 'Assessment Passed' : 'Assessment Not Passed'}
                        {result.timedOut ? ' (Time Expired)' : ''}
                      </span>
                      <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                        Score: {result.attempt.score}%
                      </h2>
                      <p className="text-sm text-slate-700 dark:text-slate-200 mt-1">
                        {result.message}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                    <button
                      type="button"
                      onClick={handleRetake}
                      className="inline-flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-bold px-4 py-2 rounded-xl transition cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Retake Quiz
                    </button>
                    <Link
                      to={`/courses/${quiz.course_id}`}
                      className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold px-4 py-2 rounded-xl transition"
                    >
                      Back to Course
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-200/70 dark:border-slate-800 text-center">
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                    <p className="text-[11px] font-medium text-slate-500">Correct Answers</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">
                      {result.attempt.correct_count} / {result.attempt.total_questions}
                    </p>
                  </div>
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                    <p className="text-[11px] font-medium text-slate-500">Points Earned</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">
                      {result.attempt.earned_points} / {result.attempt.total_points}
                    </p>
                  </div>
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3">
                    <p className="text-[11px] font-medium text-slate-500">Passing Mark</p>
                    <p className="text-lg font-bold text-blue-600 dark:text-yellow-400">
                      {result.attempt.passing_score}%
                    </p>
                  </div>
                </div>
              </div>

              {/* Per-Question Detailed Review + AI Mistake Explainer */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden dash-float-panel">
                <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Answer Review
                  </h3>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 dark:text-yellow-400">
                    <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
                    AI Review Unlocked
                  </span>
                </div>
                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {result.results.map((item, idx) => {
                    const explanation = aiExplanations[item.question_id];
                    const isExplaining = aiLoadingId === item.question_id;
                    const explainError = aiErrors[item.question_id];

                    return (
                      <div key={item.question_id} className="p-5 space-y-3">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex items-start gap-2.5">
                            {item.is_correct ? (
                              <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                            ) : (
                              <XCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-400 shrink-0 mt-0.5" />
                            )}
                            <p className="text-sm font-bold text-slate-900 dark:text-white">
                              {idx + 1}. {item.question_text}
                            </p>
                          </div>
                          <span
                            className={`text-xs font-bold px-2.5 py-0.5 rounded-full shrink-0 ${
                              item.is_correct
                                ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                : 'bg-yellow-100 dark:bg-yellow-400/20 text-slate-900 dark:text-yellow-300'
                            }`}
                          >
                            {item.earned_points} / {item.points} pt
                          </span>
                        </div>

                        <div className="pl-7 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
                          <div className="text-xs space-y-1">
                            <p className="text-slate-600 dark:text-slate-300">
                              Your answer:{' '}
                              <strong
                                className={
                                  item.is_correct
                                    ? 'text-emerald-700 dark:text-emerald-300'
                                    : 'text-yellow-700 dark:text-yellow-300'
                                }
                              >
                                {item.selected_answer || '(No answer provided)'}
                              </strong>
                            </p>
                            {!item.is_correct && (
                              <p className="text-slate-600 dark:text-slate-300">
                                Correct answer:{' '}
                                <strong className="text-emerald-700 dark:text-emerald-400">
                                  {item.correct_answer}
                                </strong>
                              </p>
                            )}
                          </div>

                          {!explanation && (
                            <button
                              type="button"
                              disabled={isExplaining}
                              onClick={() => handleExplainQuestion(item)}
                              className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-yellow-300 hover:bg-blue-100 dark:hover:bg-slate-800 disabled:opacity-60 transition cursor-pointer shrink-0 self-start sm:self-auto"
                            >
                              {isExplaining ? (
                                <>
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                  <span>Explaining...</span>
                                </>
                              ) : (
                                <>
                                  <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
                                  <span>
                                    {item.is_correct ? 'Explain Why' : 'Explain My Mistake'}
                                  </span>
                                </>
                              )}
                            </button>
                          )}
                        </div>

                        {explainError && (
                          <div className="ml-7 flex items-center gap-2 text-xs font-semibold px-3 py-2 rounded-xl bg-yellow-50 dark:bg-yellow-400/15 border border-yellow-400 text-slate-900 dark:text-yellow-200">
                            <AlertCircle className="w-3.5 h-3.5 text-yellow-600 shrink-0" />
                            <span>{explainError}</span>
                          </div>
                        )}

                        {explanation && (
                          <div className="ml-7 p-3.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-800 space-y-1.5">
                            <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-blue-700 dark:text-yellow-400">
                              <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
                              <span>Gemini AI Explanation</span>
                            </div>
                            <p className="text-xs text-slate-700 dark:text-slate-200 whitespace-pre-line leading-relaxed">
                              {explanation}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            /* ==========================================
               ACTIVE QUIZ QUESTIONS FORM (AI STRICTLY DISABLED DURING EXAM)
               ========================================== */
            <div className="space-y-4">
              {questions.map((qs, idx) => {
                const selected = answers[qs.id] || '';
                const optionsList =
                  qs.question_type === 'true_false'
                    ? ['True', 'False']
                    : Array.isArray(qs.options)
                      ? qs.options
                      : [];

                return (
                  <div
                    key={qs.id}
                    className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-4 dash-float-panel"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="w-7 h-7 rounded-lg bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                          {idx + 1}
                        </span>
                        <span className="text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-yellow-300">
                          {TYPE_LABELS[qs.question_type] || qs.question_type}
                        </span>
                      </div>
                      <span className="text-xs font-semibold text-slate-500">
                        {qs.points} {qs.points === 1 ? 'point' : 'points'}
                      </span>
                    </div>

                    <p className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                      {qs.question_text}
                    </p>

                    {qs.question_type === 'short_answer' ? (
                      <input
                        type="text"
                        value={selected}
                        onChange={(e) => handleSelectAnswer(qs.id, e.target.value)}
                        placeholder="Type your answer here..."
                        className="w-full px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                      />
                    ) : (
                      <div
                        className={
                          qs.question_type === 'true_false'
                            ? 'grid grid-cols-2 gap-3'
                            : 'space-y-2.5'
                        }
                      >
                        {optionsList.map((opt, optIdx) => {
                          const isChecked = selected === opt;
                          return (
                            <label
                              key={optIdx}
                              className={`flex items-center gap-3 p-3.5 rounded-xl border text-sm font-medium cursor-pointer transition ${
                                isChecked
                                  ? 'bg-blue-50 dark:bg-blue-950 border-blue-600 dark:border-yellow-400 text-blue-950 dark:text-white ring-1 ring-blue-600 dark:ring-yellow-400'
                                  : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-blue-50/50 dark:hover:bg-slate-800'
                              }`}
                            >
                              <input
                                type="radio"
                                name={`question-${qs.id}`}
                                value={opt}
                                checked={isChecked}
                                onChange={() => handleSelectAnswer(qs.id, opt)}
                                className="accent-blue-600 w-4 h-4 shrink-0"
                              />
                              <span className="wrap-break-word">{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Submit Footer Bar */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Answered{' '}
                  <strong className="text-slate-900 dark:text-white">
                    {answeredCount} of {questions.length}
                  </strong>{' '}
                  questions
                </p>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => handleSubmit(false)}
                  className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm px-6 py-2.5 rounded-xl transition cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {submitting ? 'Grading Quiz...' : 'Submit Quiz'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right Sidebar: Attempt History */}
        <aside className="lg:col-span-4 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-4 dash-float-panel">
            <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
              <History className="w-4 h-4 text-blue-600 dark:text-yellow-400" />
              <span>Your Attempt History ({attempts.length})</span>
            </div>

            {attempts.length === 0 ? (
              <p className="text-xs text-slate-500">
                You have not submitted this quiz yet. Complete the questions and click Submit Quiz
                to record your score.
              </p>
            ) : (
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {attempts.map((att, index) => (
                  <div
                    key={att.id || index}
                    className="flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">
                        Score: {att.score}%
                      </p>
                      <p className="text-[11px] text-slate-500">
                        {new Date(att.submitted_at).toLocaleString()}
                      </p>
                    </div>
                    <span
                      className={`font-bold uppercase px-2.5 py-0.5 rounded-full text-[10px] ${
                        att.passed
                          ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                          : 'bg-yellow-100 dark:bg-yellow-400/20 text-slate-900 dark:text-yellow-300'
                      }`}
                    >
                      {att.passed ? 'Passed' : 'Failed'}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}