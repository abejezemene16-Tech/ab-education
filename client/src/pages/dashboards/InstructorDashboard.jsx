import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  Users,
  BookOpen,
  PlusCircle,
  UserCog,
  Trash2,
  Settings,
  Globe,
  FileEdit,
  X,
  AlertCircle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import FileUploadButton from '../../components/FileUploadButton';

export default function InstructorDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [modalFeedback, setModalFeedback] = useState({ type: '', text: '' });

  // አዲስ ኮርስ መፍጠሪያ ቅጽ State
  const [formData, setFormData] = useState({
    category_id: '',
    title: '',
    description: '',
    objectives: '',
    thumbnail_url: '',
    difficulty: 'Beginner',
    estimated_duration: '',
    status: 'draft',
  });
  const [submitting, setSubmitting] = useState(false);

  const [refreshKey, setRefreshKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      try {
        const [coursesRes, catRes] = await Promise.all([
          api.get('/courses/my-courses'),
          api.get('/categories'),
        ]);
        if (!isMounted) return;

        setCourses(coursesRes.data.courses || []);
        const cats = catRes.data.categories || [];
        setCategories(cats);
        if (cats.length > 0) {
          setFormData((prev) =>
            prev.category_id ? prev : { ...prev, category_id: String(cats[0].id) }
          );
        }
      } catch {
        if (isMounted) {
          setFeedback({ type: 'error', text: 'Failed to load your courses.' });
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadData();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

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
        category_id: categories[0] ? String(categories[0].id) : '',
        title: '',
        description: '',
        objectives: '',
        thumbnail_url: '',
        difficulty: 'Beginner',
        estimated_duration: '',
        status: 'draft',
      });
      setFeedback({ type: 'success', text: 'Course created successfully!' });
      setRefreshKey((prev) => prev + 1);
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
      setFeedback({
        type: 'success',
        text: `Course marked as ${newStatus}.`,
      });
      setRefreshKey((prev) => prev + 1);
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
      setFeedback({ type: 'success', text: 'Course deleted successfully.' });
      setRefreshKey((prev) => prev + 1);
    } catch {
      setFeedback({ type: 'error', text: 'Failed to delete course.' });
    }
  };

  const totalStudents = courses.reduce((sum, c) => sum + Number(c.student_count || 0), 0);
  const totalLessons = courses.reduce((sum, c) => sum + Number(c.lesson_count || 0), 0);

  const stats = [
    {
      label: 'Created Courses',
      value: courses.length,
      icon: Layers,
      iconBg: 'bg-linear-to-br from-blue-600 to-cyan-500 text-white shadow-sm shadow-blue-500/25',
      cardTint:
        'bg-linear-to-br from-blue-50/85 via-white to-cyan-50/40 dark:from-slate-900 dark:via-blue-950/40 dark:to-slate-900',
      topBar: 'from-blue-600 to-cyan-400',
    },
    {
      label: 'Enrolled Students',
      value: totalStudents,
      icon: Users,
      iconBg:
        'bg-linear-to-br from-amber-500 to-orange-500 text-white shadow-sm shadow-amber-500/25',
      cardTint:
        'bg-linear-to-br from-amber-50/75 via-white to-blue-50/35 dark:from-slate-900 dark:via-amber-950/25 dark:to-slate-900',
      topBar: 'from-amber-500 to-yellow-400',
    },
    {
      label: 'Total Lessons',
      value: totalLessons,
      icon: BookOpen,
      iconBg:
        'bg-linear-to-br from-indigo-600 to-blue-500 text-white shadow-sm shadow-indigo-500/25',
      cardTint:
        'bg-linear-to-br from-indigo-50/80 via-white to-cyan-50/40 dark:from-slate-900 dark:via-indigo-950/40 dark:to-slate-900',
      topBar: 'from-indigo-600 to-cyan-400',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-2xl border border-blue-200/80 dark:border-blue-900/60 bg-linear-to-br from-blue-50/90 via-white to-amber-50/60 dark:from-slate-900 dark:via-blue-950/60 dark:to-slate-900 shadow-sm overflow-hidden dash-float-panel">
        <div className="h-1.5 w-full bg-linear-to-r from-blue-600 via-cyan-500 to-amber-400" />
        <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-blue-600/10 dark:bg-cyan-400/15 text-blue-700 dark:text-cyan-300 border border-blue-200/80 dark:border-cyan-500/30">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Instructor Studio
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
              Hello, <span className="brand-text-gradient">{user?.full_name}</span>
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Build courses, organize modules &amp; lessons, and publish to students.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 bg-white dark:bg-slate-800/90 hover:bg-blue-50 dark:hover:bg-slate-700 border border-blue-200/80 dark:border-slate-700 text-blue-800 dark:text-cyan-300 font-bold text-sm px-4 py-2.5 rounded-xl shadow-xs hover:-translate-y-0.5 transition"
            >
              <UserCog className="w-4 h-4" />
              Profile
            </Link>
            <button
              type="button"
              onClick={handleOpenModal}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 hover:-translate-y-0.5 text-white font-bold text-sm px-4 py-2.5 rounded-xl shadow-md shadow-blue-600/25 transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              New Course
            </button>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback.text && (
        <div
          className={`flex items-center justify-between gap-2 text-sm px-4 py-3 rounded-xl border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
              : 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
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

      {/* Interactive Floating KPI Cards */}
      <div className="grid sm:grid-cols-3 gap-6">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className={`relative overflow-hidden border border-blue-200/70 dark:border-slate-800 rounded-2xl shadow-sm p-6 flex items-center gap-4 dash-float-card ${item.cardTint}`}
            >
              <div className={`absolute top-0 inset-x-0 h-1 bg-linear-to-r ${item.topBar}`} />
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${item.iconBg}`}
              >
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                  {item.label}
                </p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {item.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Instructor Courses List */}
      <div className="bg-white border border-blue-200/70 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
        <div className="h-1 w-full bg-linear-to-r from-blue-600 via-cyan-500 to-amber-400" />
        <div className="px-6 py-4 border-b border-slate-200 bg-linear-to-r from-blue-50/60 via-white to-cyan-50/50 dark:from-slate-900 dark:via-blue-950/35 dark:to-slate-900 flex items-center justify-between">
          <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">My Courses</h2>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-100/80 dark:bg-blue-950/70 text-blue-700 dark:text-cyan-300">
            {courses.length} total
          </span>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading your courses...</div>
        ) : courses.length === 0 ? (
          <div className="p-10 text-center">
            <Layers className="w-10 h-10 text-blue-500 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900">No courses created yet</h3>
            <p className="text-sm text-slate-600 mt-1 mb-5">
              Click &quot;New Course&quot; to build your first interactive course on AB Education.
            </p>
            <button
              type="button"
              onClick={handleOpenModal}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-5 py-2.5 rounded-xl shadow-sm transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              Create First Course
            </button>
          </div>
        ) : (
          <div className="p-5 sm:p-6 space-y-4">
            {courses.map((course) => (
              <div
                key={course.id}
                className="p-5 rounded-2xl border border-blue-100 dark:border-slate-800 bg-linear-to-r from-white via-white to-blue-50/45 dark:from-slate-900/95 dark:via-slate-900 dark:to-blue-950/30 flex flex-col lg:flex-row lg:items-center justify-between gap-5 dash-float-card"
              >
                <div className="flex flex-col sm:flex-row sm:items-start gap-4 min-w-0">
                  {course.thumbnail_url && (
                    <img
                      src={course.thumbnail_url}
                      alt={course.title}
                      className="w-full sm:w-36 aspect-video object-cover rounded-xl border border-blue-200/70 dark:border-slate-700 shrink-0 shadow-xs"
                    />
                  )}
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-xs font-bold uppercase px-2.5 py-0.5 rounded-full ${
                          course.status === 'published'
                            ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                            : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        {course.status}
                      </span>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-cyan-50 dark:bg-cyan-950/60 text-cyan-800 dark:text-cyan-300">
                        {course.category_name}
                      </span>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300">
                        {course.difficulty}
                      </span>
                    </div>

                    <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                      {course.title}
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-2 max-w-2xl">
                      {course.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500 dark:text-slate-400 pt-1">
                      <span>{course.module_count || 0} Modules</span>
                      <span>•</span>
                      <span>{course.lesson_count || 0} Lessons</span>
                      <span>•</span>
                      <span className="text-blue-700 dark:text-cyan-400 font-bold">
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
                    className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 hover:-translate-y-0.5 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm transition"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    Manage Curriculum
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleToggleStatus(course)}
                    className="inline-flex items-center gap-1.5 bg-white dark:bg-slate-800 border border-blue-200 dark:border-slate-700 hover:bg-blue-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold px-3.5 py-2.5 rounded-xl transition cursor-pointer"
                  >
                    {course.status === 'published' ? (
                      <>
                        <FileEdit className="w-3.5 h-3.5 text-amber-500" />
                        Set Draft
                      </>
                    ) : (
                      <>
                        <Globe className="w-3.5 h-3.5 text-emerald-500" />
                        Publish
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteCourse(course.id, course.title)}
                    className="inline-flex items-center gap-1.5 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 text-xs font-bold px-3 py-2.5 rounded-xl transition cursor-pointer"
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

      {/* Create Course Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-blue-200/80 dark:border-slate-700 rounded-2xl shadow-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto">
            <div className="h-1.5 w-full bg-linear-to-r from-blue-600 via-cyan-500 to-amber-400" />
            <div className="p-6 sm:p-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                    Create New Course
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    You can add modules and lessons right after creating the course.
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
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                      : 'bg-red-50 dark:bg-red-950/50 border-red-200 dark:border-red-800 text-red-700 dark:text-red-300'
                  }`}
                >
                  {modalFeedback.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  ) : (
                    <AlertCircle className="w-4 h-4 shrink-0" />
                  )}
                  <span>{modalFeedback.text}</span>
                </div>
              )}

              <form onSubmit={handleCreateCourse} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Course Title *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="e.g. JavaScript Fundamentals & DOM"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Category *
                    </label>
                    <select
                      required
                      value={formData.category_id}
                      onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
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
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Difficulty
                    </label>
                    <select
                      value={formData.difficulty}
                      onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
                      className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Description *
                  </label>
                  <textarea
                    rows={3}
                    required
                    minLength={10}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Describe what students will learn in this course..."
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Learning Objectives (optional)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.objectives}
                    onChange={(e) => setFormData({ ...formData, objectives: e.target.value })}
                    placeholder="e.g. Build interactive UI components, master ES6+ syntax..."
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Estimated Duration
                    </label>
                    <input
                      type="text"
                      value={formData.estimated_duration}
                      onChange={(e) =>
                        setFormData({ ...formData, estimated_duration: e.target.value })
                      }
                      placeholder="e.g. 8 hours"
                      className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">
                      Initial Status
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value="draft">Draft (Hidden)</option>
                      <option value="published">Published (Visible to Students)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">
                    Thumbnail Banner (Upload or Paste URL)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={formData.thumbnail_url}
                      onChange={(e) =>
                        setFormData({ ...formData, thumbnail_url: e.target.value })
                      }
                      placeholder="/courses/... or https://res.cloudinary.com/..."
                      className="flex-1 px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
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
                    <div className="mt-2.5 rounded-xl overflow-hidden border border-blue-200/80 dark:border-slate-700 aspect-video max-h-40 bg-slate-950">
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
                    className="px-5 py-2.5 text-sm font-bold bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-xl shadow-sm transition cursor-pointer"
                  >
                    {submitting ? 'Creating...' : 'Create Course'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}