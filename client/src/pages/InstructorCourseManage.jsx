import { useState, useEffect } from 'react';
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
} from 'lucide-react';
import api from '../api/axios';

export default function InstructorCourseManage() {
  const { courseId } = useParams();
  const [course, setCourse] = useState(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('curriculum');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // ዳታውን እንደገና ለማደስ (Refresh ለማድረግ) የምንጠቀምበት ቁጥር
  const [refreshKey, setRefreshKey] = useState(0);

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
  const [savingLesson, setSavingLesson] = useState(false);

  // Course Settings ቅጽ
  const [settingsForm, setSettingsForm] = useState(null);
  const [savingSettings, setSavingSettings] = useState(false);

  // courseId ወይም refreshKey ሲቀየር የኮርሱን መረጃ ከ Backend ያመጣል
  useEffect(() => {
    let isMounted = true;

    const loadCourse = async () => {
      try {
        const [courseRes, catRes] = await Promise.all([
          api.get(`/courses/${courseId}`),
          api.get('/categories'),
        ]);
        if (!isMounted) return;

        const c = courseRes.data.course;
        setCourse(c);
        setCategories(catRes.data.categories || []);
        setSettingsForm({
          category_id: String(c.category_id),
          title: c.title || '',
          description: c.description || '',
          objectives: c.objectives || '',
          thumbnail_url: c.thumbnail_url || '',
          difficulty: c.difficulty || 'Beginner',
          estimated_duration: c.estimated_duration || '',
          status: c.status || 'draft',
        });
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
    };
  }, [courseId, refreshKey]);

  // 1. አዲስ Module መጨመር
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
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to add module.',
      });
    }
  };

  // 2. Module ማጥፋት
  const handleDeleteModule = async (moduleId, title) => {
    if (!window.confirm(`Delete module "${title}" and all its lessons?`)) return;
    try {
      await api.delete(`/lessons/modules/${moduleId}`);
      setFeedback({ type: 'success', text: 'Module deleted.' });
      setRefreshKey((prev) => prev + 1);
    } catch {
      setFeedback({ type: 'error', text: 'Failed to delete module.' });
    }
  };

  // 3. Lesson Modal መክፈት (አዲስ ወይም ማስተካከያ)
  const openAddLesson = (moduleId) => {
    setLessonForm({
      title: '',
      content: '',
      starter_html: '',
      starter_css: '',
      starter_js: '',
    });
    setLessonMaterials([]);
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
      setLessonModal({ open: true, moduleId, lessonId });
    } catch {
      setFeedback({ type: 'error', text: 'Failed to load lesson details.' });
    }
  };

  // 4. Lesson Save ማድረግ (Create ወይም Update)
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
      setLessonModal({ open: false, moduleId: null, lessonId: null });
      setRefreshKey((prev) => prev + 1);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to save lesson.',
      });
    } finally {
      setSavingLesson(false);
    }
  };

  // 5. Lesson ማጥፋት
  const handleDeleteLesson = async (lessonId, title) => {
    if (!window.confirm(`Delete lesson "${title}"?`)) return;
    try {
      await api.delete(`/lessons/${lessonId}`);
      setFeedback({ type: 'success', text: 'Lesson deleted.' });
      setRefreshKey((prev) => prev + 1);
    } catch {
      setFeedback({ type: 'error', text: 'Failed to delete lesson.' });
    }
  };

  // 6. ለ Lesson ተጨማሪ ፋይል (Material) መጨመርና ማጥፋት
  const handleAddMaterial = async (e) => {
    e.preventDefault();
    if (!newMaterial.title.trim() || !newMaterial.file_url.trim()) return;
    try {
      const res = await api.post(`/lessons/${lessonModal.lessonId}/materials`, newMaterial);
      setLessonMaterials((prev) => [...prev, res.data.material]);
      setNewMaterial({ title: '', file_url: '', file_type: 'pdf' });
    } catch {
      setFeedback({ type: 'error', text: 'Failed to attach material.' });
    }
  };

  const handleDeleteMaterial = async (materialId) => {
    try {
      await api.delete(`/lessons/materials/${materialId}`);
      setLessonMaterials((prev) => prev.filter((m) => m.id !== materialId));
    } catch {
      setFeedback({ type: 'error', text: 'Failed to remove material.' });
    }
  };

  // 7. Course Settings ማስተካከል
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await api.put(`/courses/${courseId}`, {
        ...settingsForm,
        category_id: Number(settingsForm.category_id),
      });
      setFeedback({ type: 'success', text: 'Course settings updated!' });
      setRefreshKey((prev) => prev + 1);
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
        <Link to="/dashboard/instructor" className="text-blue-600 font-semibold hover:underline">
          Back to Instructor Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            to="/dashboard/instructor"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-blue-600 mb-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Instructor Studio
          </Link>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="text-2xl font-bold text-slate-900">{course.title}</h1>
            <span
              className={`text-xs font-semibold uppercase px-2.5 py-0.5 rounded-full ${
                course.status === 'published'
                  ? 'bg-emerald-100 text-emerald-700'
                  : 'bg-amber-100 text-amber-700'
              }`}
            >
              {course.status}
            </span>
          </div>
        </div>

        {/* Tabs */}
        <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1 self-start">
          <button
            type="button"
            onClick={() => setActiveTab('curriculum')}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition cursor-pointer ${
              activeTab === 'curriculum'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Curriculum
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2 text-sm font-semibold rounded-lg transition cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Course Settings
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback.text && (
        <div
          className={`flex items-center justify-between gap-2 text-sm px-4 py-3 rounded-xl border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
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
        <div className="space-y-6">
          {/* Add Module Bar */}
          <form
            onSubmit={handleAddModule}
            className="bg-white border border-slate-200 rounded-xl shadow-sm p-5 flex flex-col sm:flex-row gap-3"
          >
            <input
              type="text"
              required
              value={newModuleTitle}
              onChange={(e) => setNewModuleTitle(e.target.value)}
              placeholder="New Module Title (e.g. Module 1: Getting Started)"
              className="flex-1 px-4 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-sm transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Module
            </button>
          </form>

          {/* Modules List */}
          {course.modules?.length === 0 ? (
            <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-sm text-slate-600">
              No modules yet. Add your first module above to start adding lessons.
            </div>
          ) : (
            <div className="space-y-4">
              {course.modules.map((mod, mIdx) => (
                <div
                  key={mod.id}
                  className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden"
                >
                  {/* Module Header */}
                  <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span className="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 font-bold text-xs flex items-center justify-center">
                        {mIdx + 1}
                      </span>
                      <h3 className="font-bold text-slate-900">{mod.title}</h3>
                      <span className="text-xs text-slate-500">
                        ({mod.lessons?.length || 0} lessons)
                      </span>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openAddLesson(mod.id)}
                        className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Lesson
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteModule(mod.id, mod.title)}
                        className="inline-flex items-center gap-1 text-red-600 hover:bg-red-50 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  </div>

                  {/* Lessons inside Module */}
                  {mod.lessons?.length === 0 ? (
                    <div className="px-6 py-5 text-sm text-slate-500 italic">
                      No lessons in this module yet. Click &quot;Add Lesson&quot; to create one.
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {mod.lessons.map((lesson, lIdx) => (
                        <div
                          key={lesson.id}
                          className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70"
                        >
                          <div className="flex items-center gap-3">
                            <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                            <span className="text-sm font-medium text-slate-800">
                              {mIdx + 1}.{lIdx + 1} {lesson.title}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openEditLesson(lesson.id, mod.id)}
                              className="text-xs font-semibold text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded-lg transition cursor-pointer"
                            >
                              Edit / Materials
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteLesson(lesson.id, lesson.title)}
                              className="text-xs font-semibold text-red-600 hover:bg-red-50 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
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

      {/* TAB 2: COURSE SETTINGS */}
      {activeTab === 'settings' && settingsForm && (
        <form
          onSubmit={handleSaveSettings}
          className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 sm:p-8 space-y-5"
        >
          <h2 className="text-lg font-bold text-slate-900">Edit Course Details</h2>

          <div className="grid sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Title</label>
              <input
                type="text"
                required
                value={settingsForm.title}
                onChange={(e) => setSettingsForm({ ...settingsForm, title: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
              <select
                value={settingsForm.category_id}
                onChange={(e) => setSettingsForm({ ...settingsForm, category_id: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
              <select
                value={settingsForm.status}
                onChange={(e) => setSettingsForm({ ...settingsForm, status: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Difficulty</label>
              <select
                value={settingsForm.difficulty}
                onChange={(e) => setSettingsForm({ ...settingsForm, difficulty: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Estimated Duration
              </label>
              <input
                type="text"
                value={settingsForm.estimated_duration}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, estimated_duration: e.target.value })
                }
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
              <textarea
                rows={4}
                required
                value={settingsForm.description}
                onChange={(e) => setSettingsForm({ ...settingsForm, description: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Learning Objectives
              </label>
              <textarea
                rows={3}
                value={settingsForm.objectives}
                onChange={(e) => setSettingsForm({ ...settingsForm, objectives: e.target.value })}
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Thumbnail Image URL
              </label>
              <input
                type="url"
                value={settingsForm.thumbnail_url}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, thumbnail_url: e.target.value })
                }
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={savingSettings}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-sm transition cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {savingSettings ? 'Saving...' : 'Save Course Settings'}
          </button>
        </form>
      )}

      {/* LESSON CREATE / EDIT MODAL */}
      {lessonModal.open && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-slate-900">
                {lessonModal.lessonId ? 'Edit Lesson & Materials' : 'Add New Lesson'}
              </h2>
              <button
                type="button"
                onClick={() => setLessonModal({ open: false, moduleId: null, lessonId: null })}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveLesson} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Lesson Title *
                </label>
                <input
                  type="text"
                  required
                  value={lessonForm.title}
                  onChange={(e) => setLessonForm({ ...lessonForm, title: e.target.value })}
                  placeholder="e.g. Flexbox Layout Basics"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Lesson Content *
                </label>
                <textarea
                  rows={6}
                  required
                  value={lessonForm.content}
                  onChange={(e) => setLessonForm({ ...lessonForm, content: e.target.value })}
                  placeholder="Write the full lesson explanation, examples, and key takeaways..."
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              {/* Starter Code Snippets (Optional) */}
              <div className="border-t border-slate-200 pt-4 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
                  <Code2 className="w-4 h-4 text-blue-600" />
                  <span>Starter Code Examples (Optional — used in Lesson &amp; Sandbox)</span>
                </div>

                <div className="grid sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Starter HTML
                    </label>
                    <textarea
                      rows={4}
                      value={lessonForm.starter_html}
                      onChange={(e) =>
                        setLessonForm({ ...lessonForm, starter_html: e.target.value })
                      }
                      placeholder="<h1>Hello</h1>"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Starter CSS
                    </label>
                    <textarea
                      rows={4}
                      value={lessonForm.starter_css}
                      onChange={(e) =>
                        setLessonForm({ ...lessonForm, starter_css: e.target.value })
                      }
                      placeholder="h1 { color: blue; }"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Starter JS
                    </label>
                    <textarea
                      rows={4}
                      value={lessonForm.starter_js}
                      onChange={(e) =>
                        setLessonForm({ ...lessonForm, starter_js: e.target.value })
                      }
                      placeholder="console.log('Hi');"
                      className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono bg-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setLessonModal({ open: false, moduleId: null, lessonId: null })}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingLesson}
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-sm transition cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  {savingLesson ? 'Saving...' : 'Save Lesson'}
                </button>
              </div>
            </form>

            {/* Materials Section (Edit ሲደረግ ብቻ ይታያል) */}
            {lessonModal.lessonId && (
              <div className="border-t border-slate-200 pt-5 space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <Paperclip className="w-4 h-4 text-amber-600" />
                  <span>Attached Materials (PDFs, Slides, Cheat Sheets)</span>
                </div>

                {lessonMaterials.length > 0 && (
                  <div className="space-y-2">
                    {lessonMaterials.map((mat) => (
                      <div
                        key={mat.id}
                        className="flex items-center justify-between bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"
                      >
                        <a
                          href={mat.file_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-2 text-blue-600 font-medium hover:underline"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          {mat.title}
                          <span className="text-xs uppercase text-slate-500">
                            ({mat.file_type})
                          </span>
                        </a>
                        <button
                          type="button"
                          onClick={() => handleDeleteMaterial(mat.id)}
                          className="text-xs font-semibold text-red-600 hover:underline cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <form onSubmit={handleAddMaterial} className="grid sm:grid-cols-12 gap-2.5">
                  <input
                    type="text"
                    required
                    value={newMaterial.title}
                    onChange={(e) => setNewMaterial({ ...newMaterial, title: e.target.value })}
                    placeholder="Material title (e.g. HTML5 Cheat Sheet)"
                    className="sm:col-span-4 px-3 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <input
                    type="url"
                    required
                    value={newMaterial.file_url}
                    onChange={(e) => setNewMaterial({ ...newMaterial, file_url: e.target.value })}
                    placeholder="https://... (PDF or Drive link)"
                    className="sm:col-span-5 px-3 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                  <button
                    type="submit"
                    className="sm:col-span-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold py-2 rounded-xl cursor-pointer"
                  >
                    + Attach Link
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}