import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  Trash2,
  FileText,
  Code2,
  Paperclip,
  Save,
  CheckCircle2,
  AlertCircle,
  X,
  ExternalLink,
  Terminal,
  Pencil,
  ClipboardList,
  ListChecks,
  Clock,
  Sparkles,
  Eye,
  ShieldCheck,
  Loader2,
  Check,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import FileUploadButton from '../components/FileUploadButton';
import RefreshButton from '../components/RefreshButton';
import CourseBrandIcon from '../components/CourseBrandIcon';

const RULE_TYPES = [
  { value: 'html_tag', label: 'HTML Tag exists (e.g. h1, button)' },
  { value: 'html_text', label: 'HTML Visible Text contains' },
  { value: 'html_attr', label: 'HTML Attribute contains (e.g. href=)' },
  { value: 'html_contains', label: 'HTML Code contains' },
  { value: 'css_property', label: 'CSS Property used (e.g. color, display)' },
  { value: 'css_contains', label: 'CSS Code contains (e.g. display: flex)' },
  { value: 'js_contains', label: 'JS Code contains (e.g. addEventListener)' },
  { value: 'console_output', label: 'Console Output contains' },
];

const EMPTY_RULE = { type: 'html_tag', value: '', message: '' };

const INITIAL_QUESTION_FORM = {
  question_text: '',
  question_type: 'mcq',
  options: ['', '', '', ''],
  correct_answer: '',
  points: 1,
};

async function fetchCourseBuilderPayload(courseId, isAdmin, forceFresh = false) {
  const config = forceFresh ? { params: { _t: new Date().getTime() } } : undefined;
  const usersPromise = isAdmin
    ? api.get('/admin/users', config).catch(() => ({ data: { users: [] } }))
    : Promise.resolve({ data: { users: [] } });

  const [courseRes, catRes, exRes, quizRes, usersRes] = await Promise.all([
    api.get(`/courses/${courseId}`, config),
    api.get('/categories', config),
    api.get(`/exercises/course/${courseId}`, config),
    api.get(`/quizzes/course/${courseId}`, config),
    usersPromise,
  ]);

  const c = courseRes.data.course;
  return {
    course: c,
    categories: catRes.data.categories || [],
    exercises: exRes.data.exercises || [],
    quizzes: quizRes.data.quizzes || [],
    instructors: (usersRes.data.users || []).filter(
      (u) => u.role === 'instructor' || u.role === 'admin'
    ),
  };
}

export default function InstructorCourseManage() {
  const { courseId } = useParams();
  const { user } = useAuth();
  const refreshTimerRef = useRef(null);

  const isAdmin = user?.role === 'admin';
  const backPath = isAdmin ? '/dashboard/admin' : '/dashboard/instructor';
  const backLabel = isAdmin ? 'Back to Admin Control Center' : 'Back to Instructor Studio';

  const [course, setCourse] = useState(null);
  const [categories, setCategories] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [justRefreshed, setJustRefreshed] = useState(false);
  const [activeTab, setActiveTab] = useState('curriculum');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Module መጨመሪያ
  const [newModuleTitle, setNewModuleTitle] = useState('');

  // Lesson መጨመሪያ / ማስተካከያ Modal
  const [lessonModal, setLessonModal] = useState({ open: false, moduleId: null, lessonId: null });
  const [lessonForm, setLessonForm] = useState({
    title: '',
    content: '',
    starter_html: '',
    starter_css: '',
    starter_js: '',
  });
  const [lessonMaterials, setLessonMaterials] = useState([]);
  const [newMaterial, setNewMaterial] = useState({ title: '', file_url: '', file_type: 'pdf' });
  const [lessonModalFeedback, setLessonModalFeedback] = useState({ type: '', text: '' });
  const [savingLesson, setSavingLesson] = useState(false);

  // Exercise መጨመሪያ / ማስተካከያ Modal
  const [exerciseModal, setExerciseModal] = useState({ open: false, exerciseId: null });
  const [exerciseForm, setExerciseForm] = useState({
    title: '',
    lesson_id: '',
    exercise_type: 'html',
    instructions: '',
    starter_html: '',
    starter_css: '',
    starter_js: '',
    validation_rules: [{ ...EMPTY_RULE }],
  });
  const [savingExercise, setSavingExercise] = useState(false);

  // Quiz Create / Edit Modal
  const [quizModal, setQuizModal] = useState({ open: false, quizId: null });
  const [quizForm, setQuizForm] = useState({
    title: '',
    description: '',
    passing_score: 70,
    time_limit_minutes: '',
  });
  const [savingQuiz, setSavingQuiz] = useState(false);

  // Quiz Questions Manager Modal + Gemini AI Generator
  const [questionsModal, setQuestionsModal] = useState({ open: false, quiz: null });
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [questionForm, setQuestionForm] = useState({ ...INITIAL_QUESTION_FORM });
  const [savingQuestion, setSavingQuestion] = useState(false);

  const [aiQuizTopic, setAiQuizTopic] = useState('');
  const [aiQuizCount, setAiQuizCount] = useState(3);
  const [aiGeneratingQuiz, setAiGeneratingQuiz] = useState(false);
  const [aiDraftQuestions, setAiDraftQuestions] = useState([]);
  const [aiQuizFeedback, setAiQuizFeedback] = useState({ type: '', text: '' });
  const [savingDraftIdx, setSavingDraftIdx] = useState(null);
  const [savingAllDrafts, setSavingAllDrafts] = useState(false);

  // Course Settings ቅጽ
  const [settingsForm, setSettingsForm] = useState(null);
  const [savingSettings, setSavingSettings] = useState(false);

  const applyPayload = (payload) => {
    const c = payload.course;
    setCourse(c);
    setCategories(payload.categories);
    setExercises(payload.exercises);
    setQuizzes(payload.quizzes);
    setInstructors(payload.instructors);
    setSettingsForm({
      category_id: String(c.category_id),
      instructor_id: String(c.instructor_id),
      title: c.title || '',
      description: c.description || '',
      objectives: c.objectives || '',
      thumbnail_url: c.thumbnail_url || '',
      difficulty: c.difficulty || 'Beginner',
      estimated_duration: c.estimated_duration || '',
      status: c.status || 'draft',
    });
  };

  useEffect(() => {
    let isMounted = true;

    const loadCourse = async () => {
      try {
        const payload = await fetchCourseBuilderPayload(courseId, isAdmin, false);
        if (!isMounted) return;
        applyPayload(payload);
      } catch {
        if (isMounted) {
          setFeedback({ type: 'error', text: 'Failed to load course details.' });
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadCourse();

    return () => {
      isMounted = false;
      if (refreshTimerRef.current) {
        window.clearTimeout(refreshTimerRef.current);
      }
    };
  }, [courseId, isAdmin]);

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    setJustRefreshed(false);
    try {
      const [payload] = await Promise.all([
        fetchCourseBuilderPayload(courseId, isAdmin, true),
        new Promise((resolve) => window.setTimeout(resolve, 400)),
      ]);
      applyPayload(payload);
      setJustRefreshed(true);
      if (refreshTimerRef.current) window.clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = window.setTimeout(() => setJustRefreshed(false), 2000);
    } catch {
      setFeedback({ type: 'error', text: 'Failed to refresh course data.' });
    } finally {
      setRefreshing(false);
    }
  };

  const allCourseLessons = course?.modules?.flatMap((m) => m.lessons || []) || [];

  // ==========================================
  // MODULES & LESSONS HANDLERS
  // ==========================================
  const handleAddModule = async (e) => {
    e.preventDefault();
    if (!newModuleTitle.trim()) return;
    try {
      await api.post('/lessons/modules', {
        course_id: Number(courseId),
        title: newModuleTitle.trim(),
      });
      setNewModuleTitle('');
      setFeedback({ type: 'success', text: 'Module added successfully!' });
      await handleRefresh();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to add module.',
      });
    }
  };

  const handleDeleteModule = async (moduleId, title) => {
    if (!window.confirm(`Delete module "${title}" and all its lessons?`)) return;
    try {
      await api.delete(`/lessons/modules/${moduleId}`);
      setFeedback({ type: 'success', text: 'Module deleted.' });
      await handleRefresh();
    } catch {
      setFeedback({ type: 'error', text: 'Failed to delete module.' });
    }
  };

  const closeLessonModal = () => {
    setLessonModalFeedback({ type: '', text: '' });
    setNewMaterial({ title: '', file_url: '', file_type: 'pdf' });
    setLessonModal({ open: false, moduleId: null, lessonId: null });
  };

  const openAddLesson = (moduleId) => {
    setLessonForm({
      title: '',
      content: '',
      starter_html: '',
      starter_css: '',
      starter_js: '',
    });
    setLessonMaterials([]);
    setNewMaterial({ title: '', file_url: '', file_type: 'pdf' });
    setLessonModalFeedback({ type: '', text: '' });
    setLessonModal({ open: true, moduleId, lessonId: null });
  };

  const openEditLesson = async (lessonId, moduleId) => {
    try {
      const res = await api.get(`/lessons/${lessonId}`);
      const l = res.data.lesson;
      setLessonForm({
        title: l.title || '',
        content: l.content || '',
        starter_html: l.starter_html || '',
        starter_css: l.starter_css || '',
        starter_js: l.starter_js || '',
      });
      setLessonMaterials(l.materials || []);
      setNewMaterial({ title: '', file_url: '', file_type: 'pdf' });
      setLessonModalFeedback({ type: '', text: '' });
      setLessonModal({ open: true, moduleId, lessonId });
    } catch {
      setFeedback({ type: 'error', text: 'Failed to load lesson details.' });
    }
  };

  const handleSaveLesson = async (e) => {
    e.preventDefault();
    setSavingLesson(true);
    try {
      if (lessonModal.lessonId) {
        await api.put(`/lessons/${lessonModal.lessonId}`, lessonForm);
        setFeedback({ type: 'success', text: 'Lesson updated successfully!' });
      } else {
        await api.post('/lessons', {
          module_id: lessonModal.moduleId,
          ...lessonForm,
        });
        setFeedback({ type: 'success', text: 'Lesson created successfully!' });
      }
      closeLessonModal();
      await handleRefresh();
    } catch (err) {
      setLessonModalFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to save lesson.',
      });
    } finally {
      setSavingLesson(false);
    }
  };

  const handleDeleteLesson = async (lessonId, title) => {
    if (!window.confirm(`Delete lesson "${title}"?`)) return;
    try {
      await api.delete(`/lessons/${lessonId}`);
      setFeedback({ type: 'success', text: 'Lesson deleted.' });
      await handleRefresh();
    } catch {
      setFeedback({ type: 'error', text: 'Failed to delete lesson.' });
    }
  };

  const handleAddMaterial = async (e) => {
    e.preventDefault();
    if (!newMaterial.title.trim() || !newMaterial.file_url.trim()) return;
    setLessonModalFeedback({ type: '', text: '' });
    try {
      const res = await api.post(`/lessons/${lessonModal.lessonId}/materials`, newMaterial);
      setLessonMaterials((prev) => [...prev, res.data.material]);
      setNewMaterial({ title: '', file_url: '', file_type: 'pdf' });
      setLessonModalFeedback({ type: 'success', text: 'Material attached to lesson!' });
    } catch {
      setLessonModalFeedback({ type: 'error', text: 'Failed to attach material.' });
    }
  };

  const handleDeleteMaterial = async (materialId) => {
    try {
      await api.delete(`/lessons/materials/${materialId}`);
      setLessonMaterials((prev) => prev.filter((m) => m.id !== materialId));
      setLessonModalFeedback({ type: 'success', text: 'Material removed.' });
    } catch {
      setLessonModalFeedback({ type: 'error', text: 'Failed to remove material.' });
    }
  };

  // ==========================================
  // EXERCISES HANDLERS
  // ==========================================
  const openAddExercise = () => {
    setExerciseForm({
      title: '',
      lesson_id: '',
      exercise_type: 'combined',
      instructions: '',
      starter_html: '',
      starter_css: '',
      starter_js: '',
      validation_rules: [{ ...EMPTY_RULE }],
    });
    setExerciseModal({ open: true, exerciseId: null });
  };

  const openEditExercise = (ex) => {
    setExerciseForm({
      title: ex.title || '',
      lesson_id: ex.lesson_id ? String(ex.lesson_id) : '',
      exercise_type: ex.exercise_type || 'html',
      instructions: ex.instructions || '',
      starter_html: ex.starter_html || '',
      starter_css: ex.starter_css || '',
      starter_js: ex.starter_js || '',
      validation_rules:
        ex.validation_rules && ex.validation_rules.length > 0
          ? ex.validation_rules.map((r) => ({
              type: r.type || 'html_tag',
              value: r.value || '',
              message: r.message || '',
            }))
          : [{ ...EMPTY_RULE }],
    });
    setExerciseModal({ open: true, exerciseId: ex.id });
  };

  const handleRuleChange = (index, field, value) => {
    setExerciseForm((prev) => ({
      ...prev,
      validation_rules: prev.validation_rules.map((rule, idx) =>
        idx === index ? { ...rule, [field]: value } : rule
      ),
    }));
  };

  const addRuleRow = () => {
    setExerciseForm((prev) => ({
      ...prev,
      validation_rules: [...prev.validation_rules, { ...EMPTY_RULE }],
    }));
  };

  const removeRuleRow = (index) => {
    setExerciseForm((prev) => ({
      ...prev,
      validation_rules: prev.validation_rules.filter((_, idx) => idx !== index),
    }));
  };

  const handleSaveExercise = async (e) => {
    e.preventDefault();
    const cleanedRules = exerciseForm.validation_rules
      .filter((r) => r.value.trim())
      .map((r) => ({
        type: r.type,
        value: r.value.trim(),
        message: r.message.trim() || `Check ${r.type}: ${r.value.trim()}`,
      }));

    if (cleanedRules.length === 0) {
      setFeedback({ type: 'error', text: 'Please add at least one validation rule with a value.' });
      return;
    }

    setSavingExercise(true);
    try {
      const payload = {
        course_id: Number(courseId),
        lesson_id: exerciseForm.lesson_id ? Number(exerciseForm.lesson_id) : null,
        title: exerciseForm.title.trim(),
        instructions: exerciseForm.instructions.trim(),
        exercise_type: exerciseForm.exercise_type,
        starter_html: exerciseForm.starter_html,
        starter_css: exerciseForm.starter_css,
        starter_js: exerciseForm.starter_js,
        validation_rules: cleanedRules,
      };

      if (exerciseModal.exerciseId) {
        await api.put(`/exercises/${exerciseModal.exerciseId}`, payload);
        setFeedback({ type: 'success', text: 'Exercise updated successfully!' });
      } else {
        await api.post('/exercises', payload);
        setFeedback({ type: 'success', text: 'Exercise created successfully!' });
      }
      setExerciseModal({ open: false, exerciseId: null });
      await handleRefresh();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to save exercise.',
      });
    } finally {
      setSavingExercise(false);
    }
  };

  const handleDeleteExercise = async (exerciseId, title) => {
    if (!window.confirm(`Delete exercise "${title}"?`)) return;
    try {
      await api.delete(`/exercises/${exerciseId}`);
      setFeedback({ type: 'success', text: 'Exercise deleted.' });
      await handleRefresh();
    } catch {
      setFeedback({ type: 'error', text: 'Failed to delete exercise.' });
    }
  };

  // ==========================================
  // QUIZZES, QUESTIONS & AI GENERATOR HANDLERS
  // ==========================================
  const openAddQuiz = () => {
    setQuizForm({
      title: '',
      description: '',
      passing_score: 70,
      time_limit_minutes: '',
    });
    setQuizModal({ open: true, quizId: null });
  };

  const openEditQuiz = (q) => {
    setQuizForm({
      title: q.title || '',
      description: q.description || '',
      passing_score: q.passing_score || 70,
      time_limit_minutes: q.time_limit_minutes ? String(q.time_limit_minutes) : '',
    });
    setQuizModal({ open: true, quizId: q.id });
  };

  const handleSaveQuiz = async (e) => {
    e.preventDefault();
    setSavingQuiz(true);
    try {
      const payload = {
        course_id: Number(courseId),
        title: quizForm.title.trim(),
        description: quizForm.description.trim(),
        passing_score: Number(quizForm.passing_score) || 70,
        time_limit_minutes: quizForm.time_limit_minutes
          ? Number(quizForm.time_limit_minutes)
          : null,
      };

      if (quizModal.quizId) {
        await api.put(`/quizzes/${quizModal.quizId}`, payload);
        setFeedback({ type: 'success', text: 'Quiz updated successfully!' });
      } else {
        await api.post('/quizzes', payload);
        setFeedback({ type: 'success', text: 'Quiz created! Now add questions to it.' });
      }
      setQuizModal({ open: false, quizId: null });
      await handleRefresh();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to save quiz.',
      });
    } finally {
      setSavingQuiz(false);
    }
  };

  const handleDeleteQuiz = async (quizId, title) => {
    if (!window.confirm(`Delete quiz "${title}" and all its questions?`)) return;
    try {
      await api.delete(`/quizzes/${quizId}`);
      setFeedback({ type: 'success', text: 'Quiz deleted.' });
      await handleRefresh();
    } catch {
      setFeedback({ type: 'error', text: 'Failed to delete quiz.' });
    }
  };

  const openManageQuestions = async (q) => {
    try {
      const res = await api.get(`/quizzes/${q.id}`);
      setQuizQuestions(res.data.questions || []);
      setQuestionForm({ ...INITIAL_QUESTION_FORM });
      setAiQuizTopic(res.data.quiz?.title || course?.title || '');
      setAiQuizCount(3);
      setAiDraftQuestions([]);
      setAiQuizFeedback({ type: '', text: '' });
      setQuestionsModal({ open: true, quiz: res.data.quiz });
    } catch {
      setFeedback({ type: 'error', text: 'Failed to load quiz questions.' });
    }
  };

  const handleGenerateAiQuestions = async () => {
    if (!aiQuizTopic.trim() || aiGeneratingQuiz) return;
    setAiGeneratingQuiz(true);
    setAiQuizFeedback({ type: '', text: '' });

    try {
      const res = await api.post('/ai/generate-quiz', {
        courseTitle: course?.title || '',
        topic: aiQuizTopic.trim(),
        difficulty: course?.difficulty || 'Beginner',
        count: Number(aiQuizCount) || 3,
      });

      const generated = res.data.questions || [];
      setAiDraftQuestions(generated);
      setAiQuizFeedback({
        type: 'success',
        text: `Generated ${generated.length} draft question(s). Review and click "Add" or "Add All to Quiz" to save.`,
      });
    } catch (err) {
      setAiQuizFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to generate AI quiz questions.',
      });
    } finally {
      setAiGeneratingQuiz(false);
    }
  };

  const handleApproveDraftQuestion = async (draft, idx) => {
    if (!questionsModal.quiz || savingDraftIdx !== null || savingAllDrafts) return;
    setSavingDraftIdx(idx);
    setAiQuizFeedback({ type: '', text: '' });

    try {
      const res = await api.post(`/quizzes/${questionsModal.quiz.id}/questions`, {
        question_text: draft.question_text,
        question_type: draft.question_type,
        options: draft.options,
        correct_answer: draft.correct_answer,
        points: draft.points || 1,
      });

      setQuizQuestions((prev) => [...prev, res.data.question]);
      setAiDraftQuestions((prev) => prev.filter((_, i) => i !== idx));
      setAiQuizFeedback({ type: 'success', text: 'Question saved to quiz!' });
      await handleRefresh();
    } catch (err) {
      setAiQuizFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to save draft question.',
      });
    } finally {
      setSavingDraftIdx(null);
    }
  };

  const handleApproveAllDraftQuestions = async () => {
    if (!questionsModal.quiz || aiDraftQuestions.length === 0 || savingAllDrafts) return;
    setSavingAllDrafts(true);
    setAiQuizFeedback({ type: '', text: '' });

    try {
      const savedList = [];
      for (const draft of aiDraftQuestions) {
        const res = await api.post(`/quizzes/${questionsModal.quiz.id}/questions`, {
          question_text: draft.question_text,
          question_type: draft.question_type,
          options: draft.options,
          correct_answer: draft.correct_answer,
          points: draft.points || 1,
        });
        if (res.data.question) savedList.push(res.data.question);
      }

      setQuizQuestions((prev) => [...prev, ...savedList]);
      setAiDraftQuestions([]);
      setAiQuizFeedback({
        type: 'success',
        text: `Added all ${savedList.length} AI-generated questions to this quiz!`,
      });
      await handleRefresh();
    } catch (err) {
      setAiQuizFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Some questions could not be saved.',
      });
    } finally {
      setSavingAllDrafts(false);
    }
  };

  const handleDismissDraftQuestion = (idx) => {
    setAiDraftQuestions((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleQuestionTypeChange = (nextType) => {
    setQuestionForm((prev) => ({
      ...prev,
      question_type: nextType,
      options: nextType === 'mcq' ? ['', '', '', ''] : [],
      correct_answer: nextType === 'true_false' ? 'True' : '',
    }));
  };

  const handleMcqOptionChange = (idx, value) => {
    setQuestionForm((prev) => {
      const prevVal = prev.options[idx];
      const nextOptions = prev.options.map((o, i) => (i === idx ? value : o));
      const nextCorrect = prev.correct_answer === prevVal ? value : prev.correct_answer;
      return { ...prev, options: nextOptions, correct_answer: nextCorrect };
    });
  };

  const handleAddQuestion = async (e) => {
    e.preventDefault();
    if (!questionsModal.quiz) return;

    const cleanedOptions =
      questionForm.question_type === 'mcq'
        ? questionForm.options.map((o) => o.trim()).filter(Boolean)
        : questionForm.question_type === 'true_false'
          ? ['True', 'False']
          : null;

    if (questionForm.question_type === 'mcq' && cleanedOptions.length < 2) {
      setFeedback({ type: 'error', text: 'Please enter at least 2 options for multiple choice.' });
      return;
    }

    if (!questionForm.correct_answer.trim()) {
      setFeedback({ type: 'error', text: 'Please select or enter the correct answer.' });
      return;
    }

    setSavingQuestion(true);
    try {
      const res = await api.post(`/quizzes/${questionsModal.quiz.id}/questions`, {
        question_text: questionForm.question_text.trim(),
        question_type: questionForm.question_type,
        options: cleanedOptions,
        correct_answer: questionForm.correct_answer.trim(),
        points: Math.max(1, Number(questionForm.points) || 1),
      });

      setQuizQuestions((prev) => [...prev, res.data.question]);
      setQuestionForm({ ...INITIAL_QUESTION_FORM });
      await handleRefresh();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to add question.',
      });
    } finally {
      setSavingQuestion(false);
    }
  };

  const handleDeleteQuestion = async (questionId) => {
    if (!window.confirm('Delete this question?')) return;
    try {
      await api.delete(`/quizzes/questions/${questionId}`);
      setQuizQuestions((prev) => prev.filter((item) => item.id !== questionId));
      await handleRefresh();
    } catch {
      setFeedback({ type: 'error', text: 'Failed to delete question.' });
    }
  };

  // ==========================================
  // COURSE SETTINGS HANDLER
  // ==========================================
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const payload = {
        ...settingsForm,
        category_id: Number(settingsForm.category_id),
      };
      if (isAdmin && settingsForm.instructor_id) {
        payload.instructor_id = Number(settingsForm.instructor_id);
      }
      await api.put(`/courses/${courseId}`, payload);
      setFeedback({ type: 'success', text: 'Course settings updated!' });
      await handleRefresh();
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to update course.',
      });
    } finally {
      setSavingSettings(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-sm text-slate-500">
        Loading course builder...
      </div>
    );
  }

  if (!course) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center">
        <p className="text-slate-600 mb-4">Course not found.</p>
        <Link
          to={backPath}
          className="text-blue-700 dark:text-yellow-400 font-semibold hover:underline"
        >
          {backLabel}
        </Link>
      </div>
    );
  }

  const navTabs = [
    { id: 'curriculum', label: 'Curriculum' },
    { id: 'exercises', label: `Exercises (${exercises.length})` },
    { id: 'quizzes', label: `Quizzes (${quizzes.length})` },
    { id: 'settings', label: 'Settings' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Clean White Header Card */}
      <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 dash-float-panel">
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to={backPath}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 dark:text-yellow-400 hover:underline"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {backLabel}
            </Link>
            <Link
              to={`/courses/${course.id}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-yellow-400 hover:underline"
            >
              <Eye className="w-3.5 h-3.5" />
              Preview Course
            </Link>
            <RefreshButton
              onClick={handleRefresh}
              loading={refreshing}
              justRefreshed={justRefreshed}
            />
          </div>

          <div className="flex items-start gap-3.5">
            <CourseBrandIcon
              categoryName={course.category_name}
              title={course.title}
              size="md"
            />
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#e0e9f8] dark:bg-blue-950 text-[#122652] dark:text-yellow-300 border border-[#c5d7f2] dark:border-blue-800">
                  {isAdmin ? (
                    <ShieldCheck className="w-3 h-3 text-amber-600 dark:text-yellow-400" />
                  ) : (
                    <Sparkles className="w-3 h-3 text-amber-600 dark:text-yellow-400" />
                  )}
                  {isAdmin ? 'Admin Course Manager' : 'Course Builder'}
                </span>
                <span
                  className={`text-xs font-semibold uppercase px-2.5 py-0.5 rounded-full border ${
                    course.status === 'published'
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                      : 'bg-amber-50 dark:bg-yellow-400/20 border-amber-300 text-amber-950 dark:text-yellow-300'
                  }`}
                >
                  {course.status}
                </span>
                {course.instructor_name && (
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-300">
                    Instructor: <strong>{course.instructor_name}</strong>
                  </span>
                )}
              </div>

              <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {course.title}
              </h1>
            </div>
          </div>
        </div>

        {/* 4 Navigation Tabs — Soft Muted Brand Selected Style */}
        <div className="inline-flex flex-wrap bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl p-1.5 self-start lg:self-center gap-1">
          {navTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 text-xs sm:text-sm rounded-lg border transition cursor-pointer ${
                  isActive
                    ? 'bg-[#e0e9f8] dark:bg-slate-800 text-[#122652] dark:text-yellow-300 border-[#b8cdf0] dark:border-slate-700 font-bold'
                    : 'text-slate-600 dark:text-slate-300 border-transparent hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/70 font-semibold'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Feedback Banner */}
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

      {/* TAB 1: CURRICULUM BUILDER */}
      {activeTab === 'curriculum' && (
        <div className="space-y-5">
          <form
            onSubmit={handleAddModule}
            className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-5 flex flex-col sm:flex-row gap-3 dash-float-panel"
          >
            <input
              type="text"
              required
              value={newModuleTitle}
              onChange={(e) => setNewModuleTitle(e.target.value)}
              placeholder="New Module Title (e.g. Module 1: Getting Started)"
              className="flex-1 px-4 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 bg-[#1e40af] hover:bg-blue-700 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition cursor-pointer"
            >
              <Plus className="w-4 h-4 text-yellow-400" />
              Add Module
            </button>
          </form>

          {course.modules?.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-10 text-center text-sm text-slate-600 dark:text-slate-300 dash-float-panel">
              No modules yet. Add your first module above to start adding lessons.
            </div>
          ) : (
            <div className="space-y-4">
              {course.modules.map((mod, mIdx) => (
                <div
                  key={mod.id}
                  className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden dash-float-panel"
                >
                  <div className="px-6 py-4 bg-slate-50/70 dark:bg-slate-800/80 border-b border-slate-200/80 dark:border-slate-700 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-lg bg-[#e0e9f8] dark:bg-slate-700 text-[#122652] dark:text-yellow-300 border border-[#c5d7f2] dark:border-slate-600 font-bold text-xs flex items-center justify-center">
                        {mIdx + 1}
                      </span>
                      <h3 className="font-extrabold text-slate-900 dark:text-white">{mod.title}</h3>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-yellow-400/20 text-amber-950 dark:text-yellow-300 border border-amber-200/80 dark:border-yellow-500/30">
                        {mod.lessons?.length || 0} lessons
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openAddLesson(mod.id)}
                        className="inline-flex items-center gap-1.5 bg-[#e0e9f8] hover:bg-[#1e40af] dark:bg-slate-700 dark:hover:bg-blue-600 text-[#122652] dark:text-yellow-300 hover:text-white border border-[#c5d7f2] dark:border-slate-600 hover:border-transparent text-xs font-bold px-3.5 py-1.5 rounded-xl transition cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Lesson
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteModule(mod.id, mod.title)}
                        className="inline-flex items-center gap-1 text-slate-600 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-slate-700 hover:text-slate-950 dark:hover:text-yellow-300 text-xs font-semibold px-2.5 py-1.5 rounded-xl transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>

                  {mod.lessons?.length === 0 ? (
                    <div className="px-6 py-5 text-sm text-slate-500 italic">
                      No lessons in this module yet. Click &quot;Add Lesson&quot; to create one.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {mod.lessons.map((lesson, lIdx) => (
                        <div
                          key={lesson.id}
                          className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <FileText className="w-4 h-4 text-blue-700 dark:text-yellow-400 shrink-0" />
                            <span className="text-sm font-medium text-slate-800 dark:text-slate-100 truncate">
                              {mIdx + 1}.{lIdx + 1} {lesson.title}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <Link
                              to={`/courses/${course.id}/lessons/${lesson.id}`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 px-2.5 py-1.5 rounded-lg transition"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              View
                            </Link>
                            <button
                              type="button"
                              onClick={() => openEditLesson(lesson.id, mod.id)}
                              className="text-xs font-bold text-blue-700 dark:text-yellow-400 hover:bg-[#e0e9f8] dark:hover:bg-slate-800 px-3 py-1.5 rounded-lg transition cursor-pointer"
                            >
                              Edit / Materials
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteLesson(lesson.id, lesson.title)}
                              className="text-xs font-semibold text-slate-500 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-yellow-300 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: INTERACTIVE EXERCISES BUILDER */}
      {activeTab === 'exercises' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 dash-float-panel">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Coding Practice Exercises
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Create hands-on HTML, CSS, and JavaScript challenges with automated grading rules.
              </p>
            </div>
            <button
              type="button"
              onClick={openAddExercise}
              className="inline-flex items-center justify-center gap-2 bg-[#1e40af] hover:bg-blue-700 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4 text-yellow-400" />
              New Exercise
            </button>
          </div>

          {exercises.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-10 text-center space-y-3 dash-float-panel">
              <Terminal className="w-10 h-10 text-blue-700 dark:text-yellow-400 mx-auto" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                No exercises created yet
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Add interactive coding exercises so students can practice and get automated
                feedback.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {exercises.map((ex) => (
                <div
                  key={ex.id}
                  className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 dash-float-card"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#e0e9f8] dark:bg-blue-950 text-[#122652] dark:text-blue-300">
                        {ex.exercise_type}
                      </span>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {ex.validation_rules?.length || 0} auto-check rules
                      </span>
                      {ex.lesson_title && (
                        <span className="text-xs text-amber-950 dark:text-yellow-300 bg-amber-50 dark:bg-yellow-400/20 border border-amber-200/80 dark:border-yellow-500/30 px-2.5 py-0.5 rounded-full font-semibold">
                          Lesson: {ex.lesson_title}
                        </span>
                      )}
                    </div>
                    <h3 className="font-extrabold text-slate-900 dark:text-white">{ex.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 max-w-2xl">
                      {ex.instructions}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <Link
                      to={`/exercises/${ex.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-950 dark:text-yellow-300 bg-amber-100 hover:bg-amber-200/90 dark:bg-yellow-400/15 dark:hover:bg-yellow-400/25 border border-amber-300/80 dark:border-yellow-500/30 px-3.5 py-2 rounded-xl transition"
                    >
                      <Terminal className="w-3.5 h-3.5" />
                      Preview
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEditExercise(ex)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-700 dark:text-yellow-400 hover:bg-[#e0e9f8] dark:hover:bg-slate-800 px-3.5 py-2 rounded-xl transition cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteExercise(ex.id, ex.title)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-yellow-300 px-3 py-2 rounded-xl transition cursor-pointer"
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

      {/* TAB 3: QUIZZES & ASSESSMENTS BUILDER */}
      {activeTab === 'quizzes' && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 dash-float-panel">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Quizzes &amp; Assessments
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-300 mt-0.5">
                Create graded quizzes manually or generate question drafts instantly with Gemini AI.
              </p>
            </div>
            <button
              type="button"
              onClick={openAddQuiz}
              className="inline-flex items-center justify-center gap-2 bg-[#1e40af] hover:bg-blue-700 text-white font-bold text-xs sm:text-sm px-4 py-2.5 rounded-xl transition cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4 text-yellow-400" />
              New Quiz
            </button>
          </div>

          {quizzes.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-10 text-center space-y-3 dash-float-panel">
              <ClipboardList className="w-10 h-10 text-blue-700 dark:text-yellow-400 mx-auto" />
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                No quizzes created yet
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Create a quiz so students can assess their mastery and qualify for certificates.
              </p>
            </div>
          ) : (
            <div className="space-y-3.5">
              {quizzes.map((q) => (
                <div
                  key={q.id}
                  className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 dash-float-card"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-[#e0e9f8] dark:bg-blue-950 text-[#122652] dark:text-blue-300">
                        {q.question_count} Questions
                      </span>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700">
                        Pass: {q.passing_score}%
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-yellow-400/20 text-amber-950 dark:text-yellow-300 border border-amber-200/80 dark:border-yellow-500/30">
                        <Clock className="w-3 h-3" />
                        {q.time_limit_minutes ? `${q.time_limit_minutes} min` : 'Untimed'}
                      </span>
                    </div>
                    <h3 className="font-extrabold text-slate-900 dark:text-white">{q.title}</h3>
                    {q.description && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 max-w-2xl">
                        {q.description}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openManageQuestions(q)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#122652] dark:text-yellow-300 bg-[#e0e9f8] hover:bg-[#1e40af] dark:bg-slate-800 dark:hover:bg-blue-600 hover:text-white border border-[#c5d7f2] dark:border-slate-700 hover:border-transparent px-3.5 py-2 rounded-xl transition cursor-pointer"
                    >
                      <ListChecks className="w-3.5 h-3.5" />
                      Manage Questions &amp; AI
                    </button>
                    <Link
                      to={`/quizzes/${q.id}`}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-950 dark:text-yellow-300 bg-amber-100 hover:bg-amber-200/90 dark:bg-yellow-400/15 dark:hover:bg-yellow-400/25 border border-amber-300/80 dark:border-yellow-500/30 px-3.5 py-2 rounded-xl transition"
                    >
                      Preview
                    </Link>
                    <button
                      type="button"
                      onClick={() => openEditQuiz(q)}
                      className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-yellow-400 hover:bg-[#e0e9f8] dark:hover:bg-slate-800 px-3 py-2 rounded-xl transition cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteQuiz(q.id, q.title)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-yellow-300 px-3 py-2 rounded-xl transition cursor-pointer"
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

      {/* TAB 4: COURSE SETTINGS */}
      {activeTab === 'settings' && settingsForm && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 sm:p-8 space-y-5 dash-float-panel"
        >
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">
            Edit Course Details
          </h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                Title
              </label>
              <input
                type="text"
                required
                value={settingsForm.title}
                onChange={(e) => setSettingsForm({ ...settingsForm, title: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                Category
              </label>
              <select
                value={settingsForm.category_id}
                onChange={(e) => setSettingsForm({ ...settingsForm, category_id: e.target.value })}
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
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                Status
              </label>
              <select
                value={settingsForm.status}
                onChange={(e) => setSettingsForm({ ...settingsForm, status: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>

            {isAdmin && instructors.length > 0 && (
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Assigned Instructor (Admin Only)
                </label>
                <select
                  value={settingsForm.instructor_id}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, instructor_id: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {instructors.map((inst) => (
                    <option key={inst.id} value={inst.id}>
                      {inst.full_name} ({inst.role})
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                Difficulty
              </label>
              <select
                value={settingsForm.difficulty}
                onChange={(e) => setSettingsForm({ ...settingsForm, difficulty: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                Estimated Duration
              </label>
              <input
                type="text"
                value={settingsForm.estimated_duration}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, estimated_duration: e.target.value })
                }
                className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                Description
              </label>
              <textarea
                rows={4}
                required
                value={settingsForm.description}
                onChange={(e) => setSettingsForm({ ...settingsForm, description: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                Learning Objectives
              </label>
              <textarea
                rows={3}
                value={settingsForm.objectives}
                onChange={(e) => setSettingsForm({ ...settingsForm, objectives: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                Thumbnail Banner (Upload or Paste URL)
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={settingsForm.thumbnail_url}
                  onChange={(e) =>
                    setSettingsForm({ ...settingsForm, thumbnail_url: e.target.value })
                  }
                  placeholder="/courses/react.jpg or https://res.cloudinary.com/..."
                  className="flex-1 px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <FileUploadButton
                  endpoint="/upload/thumbnail"
                  accept="image/*"
                  label="Upload Banner"
                  onSuccess={(data) => {
                    setSettingsForm((prev) => ({ ...prev, thumbnail_url: data.url }));
                    setFeedback({
                      type: 'success',
                      text: 'Banner uploaded! Click "Save Course Settings" to apply it.',
                    });
                  }}
                  onError={(msg) => setFeedback({ type: 'error', text: msg })}
                />
              </div>
              {settingsForm.thumbnail_url && (
                <div className="mt-3 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 aspect-video max-w-sm bg-slate-950">
                  <img
                    src={settingsForm.thumbnail_url}
                    alt="Course banner preview"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="inline-flex items-center gap-2 bg-[#1e40af] hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition cursor-pointer"
          >
            <Save className="w-4 h-4 text-yellow-400" />
            {savingSettings ? 'Saving...' : 'Save Course Settings'}
          </button>
        </form>
      )}

      {/* LESSON CREATE / EDIT MODAL */}
      {lessonModal.open && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {lessonModal.lessonId ? 'Edit Lesson & Materials' : 'Add New Lesson'}
              </h2>
              <button
                type="button"
                onClick={closeLessonModal}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {lessonModalFeedback.text && (
              <div
                className={`flex items-center justify-between gap-2 text-xs font-medium px-3.5 py-2.5 rounded-xl border ${
                  lessonModalFeedback.type === 'success'
                    ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                    : 'bg-yellow-50 dark:bg-yellow-400/15 border-yellow-400 text-slate-900 dark:text-yellow-200'
                }`}
              >
                <div className="flex items-center gap-2">
                  {lessonModalFeedback.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0 text-yellow-600 dark:text-yellow-400" />
                  )}
                  <span>{lessonModalFeedback.text}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setLessonModalFeedback({ type: '', text: '' })}
                  className="cursor-pointer opacity-70 hover:opacity-100"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <form onSubmit={handleSaveLesson} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Lesson Title *
                </label>
                <input
                  type="text"
                  required
                  value={lessonForm.title}
                  onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                  placeholder="e.g. Flexbox Layout Basics"
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Lesson Content *
                </label>
                <textarea
                  rows={6}
                  required
                  value={lessonForm.content}
                  onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })}
                  placeholder="Write the full lesson explanation, examples, and key takeaways..."
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
                  <Code2 className="w-4 h-4 text-blue-700 dark:text-yellow-400" />
                  <span>Starter Code Examples (Optional — loads in Try-it-Yourself Sandbox)</span>
                </div>

                <div className="grid sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Starter HTML
                    </label>
                    <textarea
                      rows={4}
                      value={lessonForm.starter_html}
                      onChange={(e) =>
                        setLessonForm({ ...lessonForm, starter_html: e.target.value })
                      }
                      placeholder="<h1>Hello</h1>"
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Starter CSS
                    </label>
                    <textarea
                      rows={4}
                      value={lessonForm.starter_css}
                      onChange={(e) =>
                        setLessonForm({ ...lessonForm, starter_css: e.target.value })
                      }
                      placeholder="h1 { color: blue; }"
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                      Starter JS
                    </label>
                    <textarea
                      rows={4}
                      value={lessonForm.starter_js}
                      onChange={(e) => setLessonForm({ ...lessonForm, starter_js: e.target.value })}
                      placeholder="console.log('Hi');"
                      className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeLessonModal}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingLesson}
                  className="inline-flex items-center gap-2 bg-[#1e40af] hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition cursor-pointer"
                >
                  <Save className="w-4 h-4 text-yellow-400" />
                  {savingLesson ? 'Saving...' : 'Save Lesson'}
                </button>
              </div>
            </form>

            {lessonModal.lessonId && (
              <div className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                  <Paperclip className="w-4 h-4 text-amber-500" />
                  <span>Attached Materials (PDFs, Slides, Cheat Sheets)</span>
                </div>

                {lessonMaterials.length > 0 && (
                  <div className="space-y-2">
                    {lessonMaterials.map((mat) => (
                      <div
                        key={mat.id}
                        className="flex items-center justify-between bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 text-sm"
                      >
                        <Link
                          to={`/materials/${mat.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-2 text-blue-700 dark:text-yellow-400 font-medium hover:underline"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          {mat.title}
                          <span className="text-xs uppercase text-slate-500">
                            ({mat.file_type})
                          </span>
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleDeleteMaterial(mat.id)}
                          className="text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-yellow-400 hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <form onSubmit={handleAddMaterial} className="space-y-2.5">
                  <div className="grid sm:grid-cols-12 gap-2.5">
                    <input
                      type="text"
                      required
                      value={newMaterial.title}
                      onChange={(e) => setNewMaterial({ ...newMaterial, title: e.target.value })}
                      placeholder="Material title (e.g. HTML5 Cheat Sheet)"
                      className="sm:col-span-4 px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="url"
                      required
                      value={newMaterial.file_url}
                      onChange={(e) => setNewMaterial({ ...newMaterial, file_url: e.target.value })}
                      placeholder="https://... or upload PDF/Slides below"
                      className="sm:col-span-5 px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="submit"
                      className="sm:col-span-3 bg-[#1e40af] hover:bg-blue-700 text-white text-xs font-bold py-2 rounded-xl cursor-pointer transition"
                    >
                      + Attach Material
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <FileUploadButton
                      endpoint="/upload/material"
                      accept=".pdf,.ppt,.pptx,.doc,.docx,.txt,image/*"
                      label="Upload PDF / Slides to Cloud"
                      onSuccess={(data) => {
                        setNewMaterial((prev) => ({
                          ...prev,
                          file_url: data.url,
                          file_type: data.file_type || 'pdf',
                          title: prev.title || data.original_name.replace(/\.[^/.]+$/, ''),
                        }));
                        setLessonModalFeedback({
                          type: 'success',
                          text: 'File uploaded to cloud! Click "+ Attach Material" to save it to this lesson.',
                        });
                      }}
                      onError={(msg) => setLessonModalFeedback({ type: 'error', text: msg })}
                    />
                    <span className="text-[11px] text-slate-500">
                      Supports PDF, PPTX, DOCX, TXT, or Images (max 10MB)
                    </span>
                  </div>
                </form>
              </div>
            )}
          </div>
        </div>
      )}

      {/* EXERCISE CREATE / EDIT MODAL */}
      {exerciseModal.open && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {exerciseModal.exerciseId ? 'Edit Coding Exercise' : 'Create Coding Exercise'}
              </h2>
              <button
                type="button"
                onClick={() => setExerciseModal({ open: false, exerciseId: null })}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveExercise} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Exercise Title *
                </label>
                <input
                  type="text"
                  required
                  value={exerciseForm.title}
                  onChange={(e) => setExerciseForm({ ...exerciseForm, title: e.target.value })}
                  placeholder="e.g. Create a Flexbox Navigation Bar"
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                    Exercise Type *
                  </label>
                  <select
                    value={exerciseForm.exercise_type}
                    onChange={(e) =>
                      setExerciseForm({ ...exerciseForm, exercise_type: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="html">HTML</option>
                    <option value="css">CSS</option>
                    <option value="javascript">JavaScript</option>
                    <option value="combined">Combined (HTML/CSS/JS)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                    Link to Lesson (Optional)
                  </label>
                  <select
                    value={exerciseForm.lesson_id}
                    onChange={(e) =>
                      setExerciseForm({ ...exerciseForm, lesson_id: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">General Course Exercise</option>
                    {allCourseLessons.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Instructions *
                </label>
                <textarea
                  rows={3}
                  required
                  value={exerciseForm.instructions}
                  onChange={(e) =>
                    setExerciseForm({ ...exerciseForm, instructions: e.target.value })
                  }
                  placeholder="Clearly describe what the student needs to build..."
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Starter HTML
                  </label>
                  <textarea
                    rows={3}
                    value={exerciseForm.starter_html}
                    onChange={(e) =>
                      setExerciseForm({ ...exerciseForm, starter_html: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Starter CSS
                  </label>
                  <textarea
                    rows={3}
                    value={exerciseForm.starter_css}
                    onChange={(e) =>
                      setExerciseForm({ ...exerciseForm, starter_css: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 dark:text-slate-300 mb-1">
                    Starter JS
                  </label>
                  <textarea
                    rows={3}
                    value={exerciseForm.starter_js}
                    onChange={(e) =>
                      setExerciseForm({ ...exerciseForm, starter_js: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-mono bg-slate-50 dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    Automated Validation Rules *
                  </span>
                  <button
                    type="button"
                    onClick={addRuleRow}
                    className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-yellow-400 hover:bg-[#e0e9f8] dark:hover:bg-slate-800 px-2.5 py-1 rounded-lg cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add Rule
                  </button>
                </div>

                <div className="space-y-2.5">
                  {exerciseForm.validation_rules.map((rule, idx) => (
                    <div
                      key={idx}
                      className="grid sm:grid-cols-12 gap-2 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3 rounded-xl items-center"
                    >
                      <select
                        value={rule.type}
                        onChange={(e) => handleRuleChange(idx, 'type', e.target.value)}
                        className="sm:col-span-4 px-2.5 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        {RULE_TYPES.map((rt) => (
                          <option key={rt.value} value={rt.value}>
                            {rt.label}
                          </option>
                        ))}
                      </select>

                      <input
                        type="text"
                        required
                        value={rule.value}
                        onChange={(e) => handleRuleChange(idx, 'value', e.target.value)}
                        placeholder="Expected value (e.g. h1 or color)"
                        className="sm:col-span-3 px-2.5 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />

                      <input
                        type="text"
                        value={rule.message}
                        onChange={(e) => handleRuleChange(idx, 'message', e.target.value)}
                        placeholder="Feedback message shown to student"
                        className="sm:col-span-4 px-2.5 py-2 border border-slate-200 dark:border-slate-700 rounded-lg text-xs bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />

                      <div className="sm:col-span-1 flex justify-end">
                        {exerciseForm.validation_rules.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeRuleRow(idx)}
                            className="text-slate-500 hover:bg-amber-50 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-yellow-300 p-1.5 rounded-lg cursor-pointer"
                            title="Remove rule"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setExerciseModal({ open: false, exerciseId: null })}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingExercise}
                  className="inline-flex items-center gap-2 bg-[#1e40af] hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition cursor-pointer"
                >
                  <Save className="w-4 h-4 text-yellow-400" />
                  {savingExercise ? 'Saving...' : 'Save Exercise'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QUIZ CREATE / EDIT MODAL */}
      {quizModal.open && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl max-w-lg w-full p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {quizModal.quizId ? 'Edit Quiz' : 'Create New Quiz'}
              </h2>
              <button
                type="button"
                onClick={() => setQuizModal({ open: false, quizId: null })}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveQuiz} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Quiz Title *
                </label>
                <input
                  type="text"
                  required
                  value={quizForm.title}
                  onChange={(e) => setQuizForm({ ...quizForm, title: e.target.value })}
                  placeholder="e.g. JavaScript Final Assessment"
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Description (Optional)
                </label>
                <textarea
                  rows={3}
                  value={quizForm.description}
                  onChange={(e) => setQuizForm({ ...quizForm, description: e.target.value })}
                  placeholder="Explain what topics this quiz covers..."
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                    Passing Score (%) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    required
                    value={quizForm.passing_score}
                    onChange={(e) => setQuizForm({ ...quizForm, passing_score: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1">
                    Time Limit (Minutes)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={quizForm.time_limit_minutes}
                    onChange={(e) =>
                      setQuizForm({ ...quizForm, time_limit_minutes: e.target.value })
                    }
                    placeholder="Optional (e.g. 15)"
                    className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setQuizModal({ open: false, quizId: null })}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingQuiz}
                  className="inline-flex items-center gap-2 bg-[#1e40af] hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition cursor-pointer"
                >
                  <Save className="w-4 h-4 text-yellow-400" />
                  {savingQuiz ? 'Saving...' : 'Save Quiz'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QUIZ QUESTIONS MANAGER MODAL + GEMINI AI GENERATOR */}
      {questionsModal.open && questionsModal.quiz && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <span className="text-xs font-bold uppercase text-blue-700 dark:text-yellow-400">
                  Manage Quiz Questions
                </span>
                <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  {questionsModal.quiz.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setQuestionsModal({ open: false, quiz: null })}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* GEMINI AI QUESTION GENERATOR PANEL */}
            <div className="rounded-2xl border border-[#c5d7f2] dark:border-slate-700 bg-[#f1f5f9] dark:bg-slate-800/60 p-4 sm:p-5 space-y-3.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#e0e9f8] dark:bg-slate-700 text-[#1e40af] dark:text-yellow-400 flex items-center justify-center shrink-0">
                    <Sparkles className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      Generate Questions with Gemini AI
                    </h3>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300">
                      Draft MCQ, True/False, and Short Answer questions in one click, then approve
                      to save.
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-yellow-400/20 text-amber-950 dark:text-yellow-300 border border-amber-200/80 dark:border-yellow-500/30">
                  Instructor AI
                </span>
              </div>

              <div className="grid sm:grid-cols-12 gap-2.5">
                <input
                  type="text"
                  value={aiQuizTopic}
                  onChange={(e) => setAiQuizTopic(e.target.value)}
                  placeholder="Topic (e.g. React useState & useEffect Hooks)"
                  className="sm:col-span-7 px-3.5 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-xl text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <select
                  value={aiQuizCount}
                  onChange={(e) => setAiQuizCount(Number(e.target.value))}
                  aria-label="Number of questions to generate"
                  className="sm:col-span-2 px-3 py-2 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-xl text-xs font-bold focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n} Qs
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={aiGeneratingQuiz || !aiQuizTopic.trim()}
                  onClick={handleGenerateAiQuestions}
                  className="sm:col-span-3 inline-flex items-center justify-center gap-1.5 bg-[#1e40af] hover:bg-blue-700 disabled:opacity-60 text-white text-xs font-bold py-2 px-3 rounded-xl transition cursor-pointer"
                >
                  {aiGeneratingQuiz ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-yellow-400" />
                      <span>Generating...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 text-yellow-400" />
                      <span>Generate</span>
                    </>
                  )}
                </button>
              </div>

              {/* Quick Lesson Topic Chips */}
              {allCourseLessons.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-bold uppercase text-slate-500 mr-1">
                    Pick lesson:
                  </span>
                  {allCourseLessons.slice(0, 5).map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setAiQuizTopic(l.title)}
                      className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 hover:border-blue-400 text-slate-700 dark:text-slate-200 hover:text-blue-700 dark:hover:text-yellow-400 transition cursor-pointer truncate max-w-48"
                    >
                      {l.title}
                    </button>
                  ))}
                </div>
              )}

              {aiQuizFeedback.text && (
                <div
                  className={`flex items-center gap-2 text-xs font-semibold px-3 py-2 rounded-xl border ${
                    aiQuizFeedback.type === 'success'
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                      : 'bg-yellow-50 dark:bg-yellow-400/15 border-yellow-400 text-slate-900 dark:text-yellow-200'
                  }`}
                >
                  {aiQuizFeedback.type === 'success' ? (
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-600" />
                  ) : (
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 text-yellow-600" />
                  )}
                  <span>{aiQuizFeedback.text}</span>
                </div>
              )}

              {/* AI Generated Draft Questions Review List */}
              {aiDraftQuestions.length > 0 && (
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                      AI Drafts Ready to Approve ({aiDraftQuestions.length})
                    </span>
                    <button
                      type="button"
                      disabled={savingAllDrafts}
                      onClick={handleApproveAllDraftQuestions}
                      className="inline-flex items-center gap-1.5 text-xs font-bold bg-amber-100 hover:bg-amber-200/90 dark:bg-yellow-400/20 dark:hover:bg-yellow-400/30 border border-amber-300/80 dark:border-yellow-500/30 disabled:opacity-60 text-amber-950 dark:text-yellow-300 px-3 py-1.5 rounded-lg transition cursor-pointer"
                    >
                      {savingAllDrafts ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Check className="w-3.5 h-3.5" />
                      )}
                      {savingAllDrafts ? 'Saving All...' : 'Add All to Quiz'}
                    </button>
                  </div>

                  <div className="space-y-2">
                    {aiDraftQuestions.map((draft, idx) => (
                      <div
                        key={idx}
                        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                      >
                        <div className="space-y-1 text-xs min-w-0">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="font-bold text-slate-900 dark:text-white">
                              {draft.question_text}
                            </span>
                            <span className="uppercase text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#e0e9f8] dark:bg-blue-950 text-[#122652] dark:text-blue-300">
                              {draft.question_type}
                            </span>
                          </div>
                          {Array.isArray(draft.options) && draft.options.length > 0 && (
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              Options: {draft.options.join(' • ')}
                            </p>
                          )}
                          <p className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                            Answer: {draft.correct_answer}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            disabled={savingDraftIdx !== null || savingAllDrafts}
                            onClick={() => handleApproveDraftQuestion(draft, idx)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold bg-[#e0e9f8] hover:bg-[#1e40af] text-[#122652] hover:text-white border border-[#c5d7f2] hover:border-transparent disabled:opacity-60 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                          >
                            {savingDraftIdx === idx ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <Plus className="w-3 h-3" />
                            )}
                            Add
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDismissDraftQuestion(idx)}
                            className="text-[11px] font-semibold text-slate-500 hover:text-slate-900 dark:hover:text-white px-2 py-1.5 rounded-lg cursor-pointer"
                          >
                            Dismiss
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Existing Questions List */}
            <div className="space-y-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Existing Questions ({quizQuestions.length})
              </h3>
              {quizQuestions.length === 0 ? (
                <p className="text-xs text-slate-500 italic bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl p-4">
                  No questions added yet. Generate drafts with AI above or add a question manually
                  below.
                </p>
              ) : (
                <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
                  {quizQuestions.map((item, idx) => (
                    <div
                      key={item.id}
                      className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex items-start justify-between gap-3 hover:border-blue-400 dark:hover:border-yellow-400 transition"
                    >
                      <div className="space-y-1 text-xs">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-slate-900 dark:text-white">
                            {idx + 1}. {item.question_text}
                          </span>
                          <span className="uppercase text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#e0e9f8] dark:bg-blue-950 text-[#122652] dark:text-blue-300">
                            {item.question_type}
                          </span>
                          <span className="text-slate-500">({item.points} pt)</span>
                        </div>
                        <p className="text-blue-700 dark:text-yellow-400 font-semibold">
                          Correct Answer: {item.correct_answer}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteQuestion(item.id)}
                        className="text-slate-500 hover:bg-amber-50 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-yellow-300 p-1.5 rounded-lg cursor-pointer shrink-0"
                        title="Delete question"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Add New Question Manually Form */}
            <form
              onSubmit={handleAddQuestion}
              className="border-t border-slate-200 dark:border-slate-800 pt-5 space-y-4"
            >
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Add New Question Manually
              </h3>

              <div className="grid sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Question Type
                  </label>
                  <select
                    value={questionForm.question_type}
                    onChange={(e) => handleQuestionTypeChange(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="mcq">Multiple Choice (MCQ)</option>
                    <option value="true_false">True / False</option>
                    <option value="short_answer">Short Answer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Points
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={questionForm.points}
                    onChange={(e) => setQuestionForm({ ...questionForm, points: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Question Text *
                </label>
                <textarea
                  rows={2}
                  required
                  value={questionForm.question_text}
                  onChange={(e) =>
                    setQuestionForm({ ...questionForm, question_text: e.target.value })
                  }
                  placeholder="Enter the question..."
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              {questionForm.question_type === 'mcq' && (
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Options (Select the radio button next to the correct answer) *
                  </label>
                  {questionForm.options.map((opt, idx) => (
                    <div key={idx} className="flex items-center gap-2.5">
                      <input
                        type="radio"
                        name="mcq-correct"
                        checked={Boolean(opt.trim()) && questionForm.correct_answer === opt}
                        disabled={!opt.trim()}
                        onChange={() =>
                          setQuestionForm((prev) => ({ ...prev, correct_answer: opt }))
                        }
                        className="accent-blue-600 w-4 h-4 shrink-0 cursor-pointer"
                        title="Mark as correct answer"
                      />
                      <input
                        type="text"
                        required={idx < 2}
                        value={opt}
                        onChange={(e) => handleMcqOptionChange(idx, e.target.value)}
                        placeholder={`Option ${idx + 1}${idx >= 2 ? ' (optional)' : ''}`}
                        className="flex-1 px-3 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  ))}
                </div>
              )}

              {questionForm.question_type === 'true_false' && (
                <div className="space-y-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Correct Answer *
                  </label>
                  <div className="flex items-center gap-4">
                    {['True', 'False'].map((val) => (
                      <label
                        key={val}
                        className="inline-flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        <input
                          type="radio"
                          name="tf-correct"
                          value={val}
                          checked={questionForm.correct_answer === val}
                          onChange={() =>
                            setQuestionForm((prev) => ({ ...prev, correct_answer: val }))
                          }
                          className="accent-blue-600 w-4 h-4"
                        />
                        {val}
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {questionForm.question_type === 'short_answer' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Expected Correct Answer (case-insensitive) *
                  </label>
                  <input
                    type="text"
                    required
                    value={questionForm.correct_answer}
                    onChange={(e) =>
                      setQuestionForm({ ...questionForm, correct_answer: e.target.value })
                    }
                    placeholder="e.g. color or addEventListener"
                    className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setQuestionsModal({ open: false, quiz: null })}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={savingQuestion}
                  className="inline-flex items-center gap-2 bg-[#1e40af] hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-yellow-400" />
                  {savingQuestion ? 'Adding...' : 'Add Question'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}