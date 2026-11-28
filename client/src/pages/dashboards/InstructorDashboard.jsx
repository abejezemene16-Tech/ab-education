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
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

export default function InstructorDashboard() {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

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

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ type: '', text: '' });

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
    { label: 'Created Courses', value: courses.length, icon: Layers, color: 'text-blue-600 bg-blue-50' },
    { label: 'Enrolled Students', value: totalStudents, icon: Users, color: 'text-amber-600 bg-amber-50' },
    { label: 'Total Lessons', value: totalLessons, icon: BookOpen, color: 'text-emerald-600 bg-emerald-50' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wide text-amber-600">
            Instructor Studio
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Hello, {user?.full_name}
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Build courses, organize modules &amp; lessons, and publish to students.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            to="/profile"
            className="inline-flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold text-sm px-4 py-2.5 rounded-xl transition"
          >
            <UserCog className="w-4 h-4" />
            Profile
          </Link>
          <button
            type="button"
            onClick={() => setShowModal(true)}
            className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-4 py-2.5 rounded-xl shadow-sm transition cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            New Course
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

      {/* KPI Cards */}
      <div className="grid sm:grid-cols-3 gap-6">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className="bg-white border border-slate-200 rounded-xl shadow-sm p-6 flex items-center gap-4"
            >
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${item.color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-600">{item.label}</p>
                <p className="text-2xl font-bold text-slate-900">{item.value}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Instructor Courses List */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">My Courses</h2>
          <span className="text-xs font-medium text-slate-500">{courses.length} total</span>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading your courses...</div>
        ) : courses.length === 0 ? (
          <div className="p-10 text-center">
            <Layers className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-900">No courses created yet</h3>
            <p className="text-sm text-slate-600 mt-1 mb-5">
              Click &quot;New Course&quot; to build your first interactive course on AB Education.
            </p>
            <button
              type="button"
              onClick={() => setShowModal(true)}
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-5 py-2.5 rounded-xl transition cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              Create First Course
            </button>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {courses.map((course) => (
              <div
                key={course.id}
                className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70 transition"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`text-xs font-semibold uppercase px-2.5 py-0.5 rounded-full ${
                        course.status === 'published'
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {course.status}
                    </span>
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {course.category_name}
                    </span>
                    <span className="text-xs font-medium px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700">
                      {course.difficulty}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-slate-900">{course.title}</h3>
                  <p className="text-sm text-slate-600 line-clamp-2 max-w-2xl">
                    {course.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 pt-1">
                    <span>{course.module_count || 0} Modules</span>
                    <span>•</span>
                    <span>{course.lesson_count || 0} Lessons</span>
                    <span>•</span>
                    <span>{course.student_count || 0} Students</span>
                    {course.estimated_duration && (
                      <>
                        <span>•</span>
                        <span>{course.estimated_duration}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <Link
                    to={`/instructor/courses/${course.id}/manage`}
                    className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    Manage Curriculum
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleToggleStatus(course)}
                    className="inline-flex items-center gap-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold px-3.5 py-2 rounded-xl transition cursor-pointer"
                  >
                    {course.status === 'published' ? (
                      <>
                        <FileEdit className="w-3.5 h-3.5" />
                        Set Draft
                      </>
                    ) : (
                      <>
                        <Globe className="w-3.5 h-3.5" />
                        Publish
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeleteCourse(course.id, course.title)}
                    className="inline-flex items-center gap-1.5 text-red-600 hover:bg-red-50 border border-red-200 text-xs font-semibold px-3 py-2 rounded-xl transition cursor-pointer"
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
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Create New Course</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  You can add modules and lessons right after creating the course.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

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
                  Thumbnail Image URL (optional)
                </label>
                <input
                  type="url"
                  value={formData.thumbnail_url}
                  onChange={(e) => setFormData({ ...formData, thumbnail_url: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-100 rounded-xl transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 text-sm font-semibold bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white rounded-xl shadow-sm transition cursor-pointer"
                >
                  {submitting ? 'Creating...' : 'Create Course'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}