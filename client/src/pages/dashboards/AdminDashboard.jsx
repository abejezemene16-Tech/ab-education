import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  Users,
  Layers,
  Award,
  UserCog,
  BookOpen,
  Flag,
  Tag,
  BarChart3,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Plus,
  ExternalLink,
  Search,
  X,
  GraduationCap,
  UserCheck,
  UserPlus,
  Eye,
  EyeOff,
  Check,
  Settings,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import FileUploadButton from '../../components/FileUploadButton';

const TABS = [
  { id: 'overview', label: 'Analytics', icon: BarChart3 },
  { id: 'users', label: 'Users & Roles', icon: Users },
  { id: 'courses', label: 'Courses', icon: Layers },
  { id: 'categories', label: 'Categories', icon: Tag },
  { id: 'certificates', label: 'Certificates', icon: Award },
  { id: 'reports', label: 'Moderation', icon: Flag },
];

const INITIAL_USER_FORM = {
  full_name: '',
  email: '',
  password: '',
  role: 'student',
  bio: '',
  is_active: true,
};

const INITIAL_COURSE_FORM = {
  title: '',
  category_id: '',
  instructor_id: '',
  difficulty: 'Beginner',
  status: 'draft',
  estimated_duration: '',
  description: '',
  objectives: '',
  thumbnail_url: '',
};

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('overview');
  const [refreshKey, setRefreshKey] = useState(0);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  // Data States
  const [stats, setStats] = useState(null);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [reports, setReports] = useState([]);

  // Filters & Category Form
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [certSearch, setCertSearch] = useState('');
  const [newCategory, setNewCategory] = useState({ name: '', description: '' });
  const [creatingCat, setCreatingCat] = useState(false);

  // Add New User Modal
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [userForm, setUserForm] = useState({ ...INITIAL_USER_FORM });
  const [showUserPassword, setShowUserPassword] = useState(false);
  const [creatingUser, setCreatingUser] = useState(false);
  const [userModalError, setUserModalError] = useState('');

  // Create New Course Modal
  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [courseForm, setCourseForm] = useState({ ...INITIAL_COURSE_FORM });
  const [openBuilderAfterCreate, setOpenBuilderAfterCreate] = useState(true);
  const [creatingCourse, setCreatingCourse] = useState(false);
  const [courseModalError, setCourseModalError] = useState('');

  useEffect(() => {
    let isMounted = true;

    const loadAdminData = async () => {
      try {
        const [statsRes, usersRes, coursesRes, catRes, certRes, reportsRes] = await Promise.all([
          api.get('/admin/stats'),
          api.get('/admin/users'),
          api.get('/admin/courses'),
          api.get('/admin/categories'),
          api.get('/admin/certificates'),
          api.get('/admin/reports'),
        ]);
        if (!isMounted) return;

        setStats(statsRes.data.stats || null);
        setCategoryBreakdown(statsRes.data.categoryBreakdown || []);
        setUsers(usersRes.data.users || []);
        setCourses(coursesRes.data.courses || []);
        setCategories(catRes.data.categories || []);
        setCertificates(certRes.data.certificates || []);
        setReports(reportsRes.data.reports || []);
      } catch (err) {
        if (isMounted) {
          setFeedback({
            type: 'error',
            text: err.response?.data?.message || 'Failed to load admin dashboard data.',
          });
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadAdminData();

    return () => {
      isMounted = false;
    };
  }, [refreshKey]);

  const showNotice = (type, text) => setFeedback({ type, text });

  // Strong Password Policy (5-Point Live Checklist)
  const passwordChecks = [
    { label: 'At least 8 characters', passed: userForm.password.length >= 8 },
    { label: 'Uppercase letter (A-Z)', passed: /[A-Z]/.test(userForm.password) },
    { label: 'Lowercase letter (a-z)', passed: /[a-z]/.test(userForm.password) },
    { label: 'At least one number (0-9)', passed: /[0-9]/.test(userForm.password) },
    { label: 'Special character (!@#$...)', passed: /[^A-Za-z0-9]/.test(userForm.password) },
  ];
  const isPasswordStrong = passwordChecks.every((rule) => rule.passed);

  // Instructors & Admins eligible for course assignment
  const assignableInstructors = users.filter(
    (u) => u.role === 'instructor' || u.role === 'admin'
  );

  // ==========================================
  // MODAL OPENERS
  // ==========================================
  const openAddUserModal = () => {
    setUserForm({ ...INITIAL_USER_FORM });
    setShowUserPassword(false);
    setUserModalError('');
    setUserModalOpen(true);
  };

  const openCreateCourseModal = () => {
    const defaultCategoryId = categories[0]?.id ? String(categories[0].id) : '';
    const defaultInstructorId = user?.id
      ? String(user.id)
      : assignableInstructors[0]?.id
        ? String(assignableInstructors[0].id)
        : '';

    setCourseForm({
      ...INITIAL_COURSE_FORM,
      category_id: defaultCategoryId,
      instructor_id: defaultInstructorId,
    });
    setOpenBuilderAfterCreate(true);
    setCourseModalError('');
    setCourseModalOpen(true);
  };

  // ==========================================
  // USER HANDLERS
  // ==========================================
  const handleCreateUser = async (e) => {
    e.preventDefault();
    setUserModalError('');

    if (!isPasswordStrong) {
      setUserModalError('Please satisfy all 5 password strength requirements.');
      return;
    }

    setCreatingUser(true);
    try {
      const res = await api.post('/admin/users', userForm);
      setUserModalOpen(false);
      setActiveTab('users');
      showNotice('success', res.data.message || 'User account created successfully!');
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setUserModalError(err.response?.data?.message || 'Failed to create user account.');
    } finally {
      setCreatingUser(false);
    }
  };

  const handleRoleChange = async (targetUser, nextRole) => {
    if (targetUser.role === nextRole) return;
    try {
      await api.patch(`/admin/users/${targetUser.id}`, { role: nextRole });
      showNotice('success', `Updated ${targetUser.full_name}'s role to ${nextRole}.`);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Failed to update role.');
    }
  };

  const handleToggleActive = async (targetUser) => {
    try {
      const nextStatus = !targetUser.is_active;
      await api.patch(`/admin/users/${targetUser.id}`, { is_active: nextStatus });
      showNotice(
        'success',
        `${targetUser.full_name} is now ${nextStatus ? 'Active' : 'Suspended'}.`
      );
      setRefreshKey((k) => k + 1);
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Failed to update account status.');
    }
  };

  const handleDeleteUser = async (targetUser) => {
    if (
      !window.confirm(
        `Permanently delete user "${targetUser.full_name}" (${targetUser.email})? This cannot be undone.`
      )
    ) {
      return;
    }
    try {
      await api.delete(`/admin/users/${targetUser.id}`);
      showNotice('success', `Deleted user "${targetUser.full_name}".`);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Failed to delete user.');
    }
  };

  // ==========================================
  // COURSE HANDLERS
  // ==========================================
  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setCourseModalError('');

    if (!courseForm.category_id) {
      setCourseModalError('Please select a category (create one in Categories tab if empty).');
      return;
    }

    setCreatingCourse(true);
    try {
      const payload = {
        ...courseForm,
        category_id: Number(courseForm.category_id),
        instructor_id: courseForm.instructor_id ? Number(courseForm.instructor_id) : undefined,
      };

      const res = await api.post('/courses', payload);
      const createdCourse = res.data.course;

      setCourseModalOpen(false);
      showNotice('success', `Course "${createdCourse.title}" created successfully!`);
      setRefreshKey((k) => k + 1);

      if (openBuilderAfterCreate && createdCourse?.id) {
        navigate(`/instructor/courses/${createdCourse.id}/manage`);
      } else {
        setActiveTab('courses');
      }
    } catch (err) {
      setCourseModalError(
        err.response?.data?.message ||
          err.response?.data?.errors?.[0]?.msg ||
          'Failed to create course.'
      );
    } finally {
      setCreatingCourse(false);
    }
  };

  const handleToggleCourseStatus = async (course) => {
    const nextStatus = course.status === 'published' ? 'draft' : 'published';
    try {
      await api.patch(`/admin/courses/${course.id}/status`, { status: nextStatus });
      showNotice('success', `"${course.title}" is now ${nextStatus}.`);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Failed to update course status.');
    }
  };

  const handleDeleteCourse = async (course) => {
    if (
      !window.confirm(
        `Delete course "${course.title}" and all its lessons, exercises, and quizzes?`
      )
    ) {
      return;
    }
    try {
      await api.delete(`/admin/courses/${course.id}`);
      showNotice('success', `Deleted course "${course.title}".`);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Failed to delete course.');
    }
  };

  // ==========================================
  // CATEGORY HANDLERS
  // ==========================================
  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.name.trim()) return;
    setCreatingCat(true);
    try {
      await api.post('/admin/categories', newCategory);
      setNewCategory({ name: '', description: '' });
      showNotice('success', 'Category created successfully!');
      setRefreshKey((k) => k + 1);
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Failed to create category.');
    } finally {
      setCreatingCat(false);
    }
  };

  const handleDeleteCategory = async (cat) => {
    if (!window.confirm(`Delete category "${cat.name}"?`)) return;
    try {
      await api.delete(`/admin/categories/${cat.id}`);
      showNotice('success', `Deleted category "${cat.name}".`);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Failed to delete category.');
    }
  };

  // ==========================================
  // MODERATION REPORT HANDLERS
  // ==========================================
  const handleUpdateReport = async (reportId, status) => {
    try {
      await api.patch(`/admin/reports/${reportId}`, { status });
      showNotice('success', `Report #${reportId} marked as ${status}.`);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Failed to update report.');
    }
  };

  // Filtered Views
  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const query = userSearch.trim().toLowerCase();
    const matchesQuery =
      !query ||
      u.full_name.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query);
    return matchesRole && matchesQuery;
  });

  const filteredCertificates = certificates.filter((cert) => {
    const query = certSearch.trim().toLowerCase();
    if (!query) return true;
    return (
      cert.certificate_code.toLowerCase().includes(query) ||
      cert.student_name.toLowerCase().includes(query) ||
      cert.course_title.toLowerCase().includes(query)
    );
  });

  const maxCategoryEnrollments = Math.max(
    1,
    ...categoryBreakdown.map((item) => item.enrollment_count)
  );

  const kpiCards = [
    {
      label: 'Total Students',
      value: stats?.total_students ?? '—',
      icon: GraduationCap,
      iconBg: 'bg-linear-to-br from-blue-600 to-cyan-500 text-white shadow-sm shadow-blue-500/25',
      cardTint:
        'bg-linear-to-br from-blue-50/80 via-white to-white dark:from-slate-900 dark:via-blue-950/35 dark:to-slate-900',
      topBar: 'from-blue-600 to-cyan-400',
    },
    {
      label: 'Instructors',
      value: stats?.total_instructors ?? '—',
      icon: UserCheck,
      iconBg:
        'bg-linear-to-br from-indigo-600 to-blue-500 text-white shadow-sm shadow-indigo-500/25',
      cardTint:
        'bg-linear-to-br from-indigo-50/80 via-white to-white dark:from-slate-900 dark:via-indigo-950/35 dark:to-slate-900',
      topBar: 'from-indigo-600 to-blue-400',
    },
    {
      label: 'Total Courses',
      value: stats?.total_courses ?? '—',
      icon: Layers,
      iconBg:
        'bg-linear-to-br from-amber-500 to-orange-500 text-white shadow-sm shadow-amber-500/25',
      cardTint:
        'bg-linear-to-br from-amber-50/75 via-white to-white dark:from-slate-900 dark:via-amber-950/25 dark:to-slate-900',
      topBar: 'from-amber-500 to-yellow-400',
    },
    {
      label: 'Total Lessons',
      value: stats?.total_lessons ?? '—',
      icon: BookOpen,
      iconBg: 'bg-linear-to-br from-cyan-600 to-blue-600 text-white shadow-sm shadow-cyan-500/25',
      cardTint:
        'bg-linear-to-br from-cyan-50/80 via-white to-white dark:from-slate-900 dark:via-cyan-950/30 dark:to-slate-900',
      topBar: 'from-cyan-500 to-blue-500',
    },
    {
      label: 'Certificates Issued',
      value: stats?.total_certificates ?? '—',
      icon: Award,
      iconBg:
        'bg-linear-to-br from-emerald-600 to-cyan-600 text-white shadow-sm shadow-emerald-500/25',
      cardTint:
        'bg-linear-to-br from-emerald-50/75 via-white to-white dark:from-slate-900 dark:via-emerald-950/25 dark:to-slate-900',
      topBar: 'from-emerald-500 to-cyan-400',
    },
    {
      label: 'Pending Reports',
      value: stats?.pending_reports ?? '—',
      icon: Flag,
      iconBg: 'bg-linear-to-br from-rose-600 to-amber-500 text-white shadow-sm shadow-rose-500/25',
      cardTint:
        'bg-linear-to-br from-rose-50/70 via-white to-white dark:from-slate-900 dark:via-rose-950/25 dark:to-slate-900',
      topBar: 'from-rose-500 to-amber-400',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header Banner */}
      <div className="rounded-2xl border border-blue-200/80 dark:border-blue-900/60 bg-linear-to-br from-blue-50/90 via-white to-cyan-50/85 dark:from-slate-900 dark:via-blue-950/60 dark:to-slate-900 shadow-sm overflow-hidden dash-float-panel">
        <div className="h-1.5 w-full bg-linear-to-r from-blue-600 via-cyan-500 to-amber-400" />
        <div className="p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex-1 min-w-0">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-blue-600/10 dark:bg-cyan-400/15 text-blue-700 dark:text-cyan-300 border border-blue-200/80 dark:border-cyan-500/30">
              <ShieldCheck className="w-3.5 h-3.5 text-amber-500" />
              Admin Control Center
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
              Platform Administration —{' '}
              <span className="brand-text-gradient">{user?.full_name}</span>
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Create &amp; manage users, courses, modules, lessons, exams, categories, and reports.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={openAddUserModal}
              className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-3 py-2 rounded-xl shadow-sm hover:-translate-y-0.5 transition cursor-pointer whitespace-nowrap"
            >
              <UserPlus className="w-3.5 h-3.5" />
              Add New User
            </button>
            <button
              type="button"
              onClick={openCreateCourseModal}
              className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3 py-2 rounded-xl shadow-sm hover:-translate-y-0.5 transition cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              Create New Course
            </button>
            <Link
              to="/profile"
              className="inline-flex items-center gap-1.5 bg-white dark:bg-slate-800/90 hover:bg-blue-50 dark:hover:bg-slate-700 border border-blue-200/80 dark:border-slate-700 text-blue-800 dark:text-cyan-300 font-bold text-xs px-3 py-2 rounded-xl shadow-xs hover:-translate-y-0.5 transition whitespace-nowrap"
            >
              <UserCog className="w-3.5 h-3.5" />
              Edit Profile
            </Link>
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback.text && (
        <div
          className={`flex items-center justify-between gap-2 text-sm px-4 py-3 rounded-xl border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
              : 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300'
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

      {/* Interactive Floating KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {kpiCards.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.label}
              className={`relative overflow-hidden border border-blue-200/70 dark:border-slate-800 rounded-2xl shadow-sm p-4 flex flex-col gap-3 dash-float-card ${item.cardTint}`}
            >
              <div className={`absolute top-0 inset-x-0 h-1 bg-linear-to-r ${item.topBar}`} />
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center mt-1 ${item.iconBg}`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                  {item.label}
                </p>
                <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                  {item.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Navigation Tabs */}
      <div className="bg-linear-to-r from-blue-50/75 via-white to-cyan-50/75 dark:from-slate-900 dark:via-blue-950/40 dark:to-slate-900 border border-blue-200/70 dark:border-slate-800 rounded-2xl p-1.5 flex flex-wrap gap-1.5 shadow-sm dash-float-panel">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          const badge =
            tab.id === 'reports' && stats?.pending_reports > 0 ? stats.pending_reports : null;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold rounded-xl transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25 -translate-y-0.5'
                  : 'text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-cyan-300 hover:bg-white/90 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {badge !== null && (
                <span
                  className={`text-[11px] font-bold px-1.5 py-0.5 rounded-full ${
                    isActive ? 'bg-amber-400 text-slate-950' : 'bg-rose-600 text-white'
                  }`}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-sm text-slate-500">
          Loading platform records...
        </div>
      ) : (
        <>
          {/* ==========================================
              TAB 1: ANALYTICS OVERVIEW
              ========================================== */}
          {activeTab === 'overview' && (
            <div className="grid lg:grid-cols-12 gap-6">
              {/* Category Distribution Chart */}
              <div className="lg:col-span-7 bg-white border border-blue-200/70 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden dash-float-panel">
                <div className="h-1 w-full bg-linear-to-r from-blue-600 via-indigo-500 to-cyan-400" />
                <div className="p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900">
                        Enrollments &amp; Courses by Category
                      </h2>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Real-time distribution across active platform categories
                      </p>
                    </div>
                    <span className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-cyan-400 flex items-center justify-center">
                      <BarChart3 className="w-5 h-5" />
                    </span>
                  </div>

                  {categoryBreakdown.length === 0 ? (
                    <p className="text-sm text-slate-500 py-6 text-center">No categories found.</p>
                  ) : (
                    <div className="space-y-3.5">
                      {categoryBreakdown.map((item) => {
                        const widthPct = Math.max(
                          6,
                          Math.round((item.enrollment_count / maxCategoryEnrollments) * 100)
                        );
                        return (
                          <div
                            key={item.id}
                            className="p-3 rounded-xl bg-slate-50/90 dark:bg-slate-800/45 border border-slate-200/70 dark:border-slate-800 space-y-1.5 dash-float-card"
                          >
                            <div className="flex items-center justify-between text-xs font-semibold gap-2">
                              <span className="text-slate-800 dark:text-slate-100">
                                {item.name}
                              </span>
                              <span className="text-slate-500 shrink-0">
                                {item.course_count} courses •{' '}
                                <strong className="text-blue-600 dark:text-cyan-400">
                                  {item.enrollment_count} enrollments
                                </strong>
                              </span>
                            </div>
                            <div className="w-full h-2.5 bg-slate-200/80 dark:bg-slate-700 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-linear-to-r from-blue-600 via-indigo-600 to-cyan-400 rounded-full transition-all duration-300"
                                style={{ width: `${item.enrollment_count > 0 ? widthPct : 0}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>

              {/* Platform Health Summary */}
              <div className="lg:col-span-5 bg-white border border-blue-200/70 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden dash-float-panel">
                <div className="h-1 w-full bg-linear-to-r from-indigo-600 via-cyan-500 to-amber-400" />
                <div className="p-6 space-y-4">
                  <h2 className="text-base font-extrabold text-slate-900">
                    Platform Health Summary
                  </h2>
                  <div className="space-y-2.5 text-sm">
                    <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-blue-50/55 dark:bg-slate-800/50 border border-blue-100 dark:border-slate-800 dash-float-card">
                      <span className="text-slate-600 dark:text-slate-300">
                        Total Registered Accounts
                      </span>
                      <span className="font-extrabold text-slate-900 dark:text-white">
                        {stats?.total_users || 0}
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-emerald-50/55 dark:bg-slate-800/50 border border-emerald-100 dark:border-slate-800 dash-float-card">
                      <span className="text-slate-600 dark:text-slate-300">Active Accounts</span>
                      <span className="font-extrabold text-emerald-600 dark:text-emerald-400">
                        {stats?.active_users || 0}
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-amber-50/55 dark:bg-slate-800/50 border border-amber-100 dark:border-slate-800 dash-float-card">
                      <span className="text-slate-600 dark:text-slate-300">
                        Published / Draft Courses
                      </span>
                      <span className="font-extrabold text-slate-900 dark:text-white">
                        <span className="text-emerald-600 dark:text-emerald-400">
                          {stats?.published_courses || 0}
                        </span>{' '}
                        /{' '}
                        <span className="text-amber-600 dark:text-amber-400">
                          {stats?.draft_courses || 0}
                        </span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-cyan-50/55 dark:bg-slate-800/50 border border-cyan-100 dark:border-slate-800 dash-float-card">
                      <span className="text-slate-600 dark:text-slate-300">Total Enrollments</span>
                      <span className="font-extrabold text-blue-600 dark:text-cyan-400">
                        {stats?.total_enrollments || 0}
                      </span>
                    </div>
                    <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-rose-50/55 dark:bg-slate-800/50 border border-rose-100 dark:border-slate-800 dash-float-card">
                      <span className="text-slate-600 dark:text-slate-300">Moderation Queue</span>
                      <span className="font-extrabold text-rose-600 dark:text-rose-400">
                        {stats?.pending_reports || 0} pending / {stats?.total_reports || 0} total
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==========================================
              TAB 2: USERS & ROLES MANAGEMENT
              ========================================== */}
          {activeTab === 'users' && (
            <div className="bg-white border border-blue-200/70 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden dash-float-panel">
              <div className="h-1 w-full bg-linear-to-r from-blue-600 via-cyan-500 to-amber-400" />
              <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-blue-600 dark:text-cyan-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search users by name or email..."
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="px-3.5 py-2 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                  >
                    <option value="all">All Roles ({users.length})</option>
                    <option value="student">Students</option>
                    <option value="instructor">Instructors</option>
                    <option value="admin">Admins</option>
                  </select>
                  <button
                    type="button"
                    onClick={openAddUserModal}
                    className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl shadow-xs transition cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    Add New User
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-linear-to-r from-blue-50/80 via-slate-50 to-cyan-50/80 dark:from-slate-900 dark:via-blue-950/40 dark:to-slate-900 text-xs uppercase text-blue-900/75 dark:text-cyan-300 border-b border-slate-200">
                    <tr>
                      <th className="px-5 py-3.5">User</th>
                      <th className="px-5 py-3.5">Role</th>
                      <th className="px-5 py-3.5">Activity</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredUsers.map((item) => {
                      const isSelf = item.id === user?.id;
                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-blue-50/45 dark:hover:bg-blue-950/25 transition-colors"
                        >
                          <td className="px-5 py-3.5">
                            <p className="font-semibold text-slate-900">
                              {item.full_name}{' '}
                              {isSelf && (
                                <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-blue-100 dark:bg-blue-900/60 text-blue-700 dark:text-cyan-300 ml-1">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="text-xs text-slate-500">{item.email}</p>
                          </td>
                          <td className="px-5 py-3.5">
                            <select
                              disabled={isSelf}
                              value={item.role}
                              onChange={(e) => handleRoleChange(item, e.target.value)}
                              className="px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold capitalize bg-white disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-blue-600"
                            >
                              <option value="student">student</option>
                              <option value="instructor">instructor</option>
                              <option value="admin">admin</option>
                            </select>
                          </td>
                          <td className="px-5 py-3.5 text-xs text-slate-600">
                            {item.role === 'instructor'
                              ? `${item.created_courses} courses created`
                              : `${item.enrolled_courses} enrolled`}
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                                item.is_active
                                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300'
                              }`}
                            >
                              {item.is_active ? 'Active' : 'Suspended'}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                            <button
                              type="button"
                              disabled={isSelf}
                              onClick={() => handleToggleActive(item)}
                              className="text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/40 disabled:opacity-40 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                            >
                              {item.is_active ? 'Suspend' : 'Activate'}
                            </button>
                            <button
                              type="button"
                              disabled={isSelf}
                              onClick={() => handleDeleteUser(item)}
                              className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 disabled:opacity-40 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ==========================================
              TAB 3: COURSE MODERATION & MANAGEMENT
              ========================================== */}
          {activeTab === 'courses' && (
            <div className="bg-white border border-blue-200/70 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden dash-float-panel">
              <div className="h-1 w-full bg-linear-to-r from-blue-600 via-cyan-500 to-amber-400" />
              <div className="px-6 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-extrabold text-slate-900">
                  All Platform Courses ({courses.length})
                </h2>
                <button
                  type="button"
                  onClick={openCreateCourseModal}
                  className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl shadow-xs transition cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Create New Course
                </button>
              </div>

              {courses.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  No courses created yet. Click &quot;Create New Course&quot; to add one.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-linear-to-r from-blue-50/80 via-slate-50 to-cyan-50/80 dark:from-slate-900 dark:via-blue-950/40 dark:to-slate-900 text-xs uppercase text-blue-900/75 dark:text-cyan-300 border-b border-slate-200">
                      <tr>
                        <th className="px-5 py-3.5">Course</th>
                        <th className="px-5 py-3.5">Instructor</th>
                        <th className="px-5 py-3.5">Content &amp; Students</th>
                        <th className="px-5 py-3.5">Status</th>
                        <th className="px-5 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {courses.map((c) => (
                        <tr
                          key={c.id}
                          className="hover:bg-blue-50/45 dark:hover:bg-blue-950/25 transition-colors"
                        >
                          <td className="px-5 py-3.5">
                            <p className="font-semibold text-slate-900">{c.title}</p>
                            <p className="text-xs text-slate-500">
                              {c.category_name} • {c.difficulty}
                            </p>
                          </td>
                          <td className="px-5 py-3.5 text-xs font-medium text-slate-700">
                            {c.instructor_name}
                          </td>
                          <td className="px-5 py-3.5 text-xs text-slate-600">
                            {c.module_count ?? 0} modules • {c.lesson_count} lessons •{' '}
                            {c.exercise_count ?? 0} labs • {c.quiz_count ?? 0} exams •{' '}
                            {c.student_count} students
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`text-xs font-semibold uppercase px-2.5 py-0.5 rounded-full ${
                                c.status === 'published'
                                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                              }`}
                            >
                              {c.status}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                            <Link
                              to={`/courses/${c.id}`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 px-2.5 py-1.5 rounded-lg transition"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              View
                            </Link>
                            <Link
                              to={`/instructor/courses/${c.id}/manage`}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 px-2.5 py-1.5 rounded-lg transition"
                            >
                              <Settings className="w-3.5 h-3.5" />
                              Manage
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleToggleCourseStatus(c)}
                              className="text-xs font-semibold text-blue-600 dark:text-cyan-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                            >
                              {c.status === 'published' ? 'Unpublish' : 'Publish'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCourse(c)}
                              className="text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                            >
                              Delete
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ==========================================
              TAB 4: CATEGORIES MANAGEMENT
              ========================================== */}
          {activeTab === 'categories' && (
            <div className="grid lg:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={handleCreateCategory}
                className="lg:col-span-4 bg-white border border-blue-200/70 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden dash-float-panel"
              >
                <div className="h-1 w-full bg-linear-to-r from-blue-600 via-cyan-500 to-amber-400" />
                <div className="p-6 space-y-4">
                  <h2 className="text-base font-extrabold text-slate-900">Add New Category</h2>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Category Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={newCategory.name}
                      onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                      placeholder="e.g. Python Programming"
                      className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Description (Optional)
                    </label>
                    <textarea
                      rows={3}
                      value={newCategory.description}
                      onChange={(e) =>
                        setNewCategory({ ...newCategory, description: e.target.value })
                      }
                      placeholder="Short overview of topics in this category..."
                      className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={creatingCat}
                    className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm py-2.5 rounded-xl shadow-sm transition cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {creatingCat ? 'Creating...' : 'Create Category'}
                  </button>
                </div>
              </form>

              <div className="lg:col-span-8 bg-white border border-blue-200/70 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
                <div className="h-1 w-full bg-linear-to-r from-indigo-600 via-blue-500 to-cyan-400" />
                <div className="px-6 py-4 border-b border-slate-200">
                  <h2 className="text-base font-extrabold text-slate-900">
                    Existing Categories ({categories.length})
                  </h2>
                </div>
                <div className="p-4 sm:p-5 space-y-3">
                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="px-5 py-4 rounded-xl border border-blue-100 dark:border-slate-800 bg-linear-to-r from-blue-50/40 via-white to-cyan-50/35 dark:from-slate-900 dark:via-blue-950/25 dark:to-slate-900 flex items-center justify-between gap-4 dash-float-card"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-slate-900 dark:text-white">
                            {cat.name}
                          </span>
                          <span className="text-[11px] font-mono text-slate-500">/{cat.slug}</span>
                          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-100/80 dark:bg-blue-950/70 text-blue-700 dark:text-cyan-300">
                            {cat.course_count} courses
                          </span>
                        </div>
                        {cat.description && (
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                            {cat.description}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 px-2.5 py-1.5 rounded-lg transition cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ==========================================
              TAB 5: CERTIFICATES REGISTRY
              ========================================== */}
          {activeTab === 'certificates' && (
            <div className="bg-white border border-blue-200/70 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden dash-float-panel">
              <div className="h-1 w-full bg-linear-to-r from-blue-600 via-cyan-500 to-amber-400" />
              <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-base font-extrabold text-slate-900">
                  Issued Certificates ({certificates.length})
                </h2>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-blue-600 dark:text-cyan-400 absolute left-3.5 top-2.5" />
                  <input
                    type="text"
                    value={certSearch}
                    onChange={(e) => setCertSearch(e.target.value)}
                    placeholder="Filter by code, student, course..."
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>

              {filteredCertificates.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  No matching certificate records found.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-linear-to-r from-blue-50/80 via-slate-50 to-cyan-50/80 dark:from-slate-900 dark:via-blue-950/40 dark:to-slate-900 text-xs uppercase text-blue-900/75 dark:text-cyan-300 border-b border-slate-200">
                      <tr>
                        <th className="px-5 py-3.5">Code</th>
                        <th className="px-5 py-3.5">Student</th>
                        <th className="px-5 py-3.5">Course</th>
                        <th className="px-5 py-3.5">Issued Date</th>
                        <th className="px-5 py-3.5 text-right">Verify</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredCertificates.map((cert) => (
                        <tr
                          key={cert.id}
                          className="hover:bg-blue-50/45 dark:hover:bg-blue-950/25 transition-colors"
                        >
                          <td className="px-5 py-3.5 font-mono text-xs font-bold text-blue-600 dark:text-cyan-400">
                            {cert.certificate_code}
                          </td>
                          <td className="px-5 py-3.5">
                            <p className="font-semibold text-slate-900">{cert.student_name}</p>
                            <p className="text-xs text-slate-500">{cert.student_email}</p>
                          </td>
                          <td className="px-5 py-3.5 text-xs font-medium text-slate-700">
                            {cert.course_title}
                          </td>
                          <td className="px-5 py-3.5 text-xs text-slate-500">
                            {new Date(cert.issued_at).toLocaleDateString()}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <Link
                              to={`/verify/${cert.certificate_code}`}
                              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 dark:text-emerald-400 hover:underline"
                            >
                              View QR
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ==========================================
              TAB 6: CONTENT MODERATION REPORTS
              ========================================== */}
          {activeTab === 'reports' && (
            <div className="bg-white border border-blue-200/70 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden">
              <div className="h-1 w-full bg-linear-to-r from-rose-500 via-amber-400 to-blue-600" />
              <div className="px-6 py-4 border-b border-slate-200">
                <h2 className="text-base font-extrabold text-slate-900">
                  Reported Learning Content ({reports.length})
                </h2>
              </div>

              {reports.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                  <p className="text-sm font-semibold text-slate-900">All clear!</p>
                  <p className="text-xs text-slate-500">
                    There are currently no reported content items awaiting moderation.
                  </p>
                </div>
              ) : (
                <div className="p-4 sm:p-5 space-y-3">
                  {reports.map((rep) => (
                    <div
                      key={rep.id}
                      className="px-5 py-4 rounded-xl border border-blue-100 dark:border-slate-800 bg-linear-to-r from-slate-50/70 via-white to-blue-50/35 dark:from-slate-900 dark:via-blue-950/20 dark:to-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4 dash-float-card"
                    >
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-cyan-300">
                            {rep.target_type} #{rep.target_id}
                          </span>
                          <span
                            className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded-full ${
                              rep.status === 'pending'
                                ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300'
                                : rep.status === 'resolved'
                                  ? 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {rep.status}
                          </span>
                          <span className="text-xs text-slate-500">
                            Reported by {rep.reporter_name} •{' '}
                            {new Date(rep.created_at).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-slate-800 dark:text-slate-200 wrap-break-word">
                          {rep.reason}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {rep.status !== 'resolved' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateReport(rep.id, 'resolved')}
                            className="text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 rounded-lg transition cursor-pointer"
                          >
                            Resolve
                          </button>
                        )}
                        {rep.status !== 'dismissed' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateReport(rep.id, 'dismissed')}
                            className="text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-3.5 py-1.5 rounded-lg transition cursor-pointer"
                          >
                            Dismiss
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* ==========================================
          MODAL 1: ADD NEW USER (STUDENT / INSTRUCTOR / ADMIN)
          ========================================== */}
      {userModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-blue-200/80 dark:border-slate-700 rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto">
            <div className="h-1.5 w-full bg-linear-to-r from-blue-600 via-cyan-500 to-amber-400" />
            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-cyan-400">
                    Admin User Creation
                  </span>
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                    Add New User Account
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setUserModalOpen(false)}
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {userModalError && (
                <div className="flex items-center gap-2 text-xs font-medium bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 px-3.5 py-2.5 rounded-xl">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{userModalError}</span>
                </div>
              )}

              <form onSubmit={handleCreateUser} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={userForm.full_name}
                    onChange={(e) => setUserForm({ ...userForm, full_name: e.target.value })}
                    placeholder="e.g. Selamawit Tadesse"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={userForm.email}
                      onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                      placeholder="user@abeducation.com"
                      className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Account Role *
                    </label>
                    <select
                      value={userForm.role}
                      onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                      className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value="student">Student</option>
                      <option value="instructor">Instructor</option>
                      <option value="admin">Admin</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Password (Strong Policy) *
                  </label>
                  <div className="relative">
                    <input
                      type={showUserPassword ? 'text' : 'password'}
                      required
                      value={userForm.password}
                      onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                      placeholder="Create a strong password..."
                      className="w-full pl-3.5 pr-10 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowUserPassword((prev) => !prev)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                      aria-label="Toggle password visibility"
                    >
                      {showUserPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 rounded-xl p-3">
                    {passwordChecks.map((rule) => (
                      <div
                        key={rule.label}
                        className={`flex items-center gap-1.5 text-[11px] font-medium ${
                          rule.passed
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        <Check
                          className={`w-3.5 h-3.5 shrink-0 ${
                            rule.passed ? 'opacity-100' : 'opacity-30'
                          }`}
                        />
                        <span>{rule.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Short Bio (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={userForm.bio}
                    onChange={(e) => setUserForm({ ...userForm, bio: e.target.value })}
                    placeholder="Instructor specialty or student note..."
                    className="w-full px-3.5 py-2 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={userForm.is_active}
                    onChange={(e) => setUserForm({ ...userForm, is_active: e.target.checked })}
                    className="w-4 h-4 accent-blue-600 rounded"
                  />
                  Account is active &amp; email pre-verified immediately
                </label>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setUserModalOpen(false)}
                    className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingUser || !isPasswordStrong}
                    className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm px-5 py-2.5 rounded-xl shadow-sm transition cursor-pointer"
                  >
                    <UserPlus className="w-4 h-4" />
                    {creatingUser ? 'Creating...' : 'Create User'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          MODAL 2: CREATE NEW COURSE (ADMIN SUPERPOWER)
          ========================================== */}
      {courseModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-blue-200/80 dark:border-slate-700 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="h-1.5 w-full bg-linear-to-r from-blue-600 via-cyan-500 to-amber-400" />
            <div className="p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-cyan-400">
                    Admin Course Creation
                  </span>
                  <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
                    Create New Course
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setCourseModalOpen(false)}
                  className="text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {courseModalError && (
                <div className="flex items-center gap-2 text-xs font-medium bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 px-3.5 py-2.5 rounded-xl">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{courseModalError}</span>
                </div>
              )}

              <form onSubmit={handleCreateCourse} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Course Title *
                  </label>
                  <input
                    type="text"
                    required
                    minLength={3}
                    value={courseForm.title}
                    onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                    placeholder="e.g. Modern Node.js & REST APIs"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Category *
                    </label>
                    <select
                      required
                      value={courseForm.category_id}
                      onChange={(e) =>
                        setCourseForm({ ...courseForm, category_id: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      {categories.length === 0 && <option value="">No categories available</option>}
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Assign Instructor *
                    </label>
                    <select
                      value={courseForm.instructor_id}
                      onChange={(e) =>
                        setCourseForm({ ...courseForm, instructor_id: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      {assignableInstructors.map((inst) => (
                        <option key={inst.id} value={inst.id}>
                          {inst.full_name} ({inst.role})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Difficulty
                    </label>
                    <select
                      value={courseForm.difficulty}
                      onChange={(e) =>
                        setCourseForm({ ...courseForm, difficulty: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value="Beginner">Beginner</option>
                      <option value="Intermediate">Intermediate</option>
                      <option value="Advanced">Advanced</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Status
                    </label>
                    <select
                      value={courseForm.status}
                      onChange={(e) => setCourseForm({ ...courseForm, status: e.target.value })}
                      className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
                    >
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Duration
                    </label>
                    <input
                      type="text"
                      value={courseForm.estimated_duration}
                      onChange={(e) =>
                        setCourseForm({ ...courseForm, estimated_duration: e.target.value })
                      }
                      placeholder="e.g. 6 Weeks"
                      className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Course Description * (min 10 chars)
                  </label>
                  <textarea
                    rows={3}
                    required
                    minLength={10}
                    value={courseForm.description}
                    onChange={(e) =>
                      setCourseForm({ ...courseForm, description: e.target.value })
                    }
                    placeholder="Describe what learners will build and master in this course..."
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Learning Objectives (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={courseForm.objectives}
                    onChange={(e) => setCourseForm({ ...courseForm, objectives: e.target.value })}
                    placeholder="• Understand core concepts&#10;• Build interactive projects"
                    className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Course Banner (Upload or Paste URL)
                  </label>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={courseForm.thumbnail_url}
                      onChange={(e) =>
                        setCourseForm({ ...courseForm, thumbnail_url: e.target.value })
                      }
                      placeholder="/courses/javascript.jpg or https://..."
                      className="flex-1 px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <FileUploadButton
                      endpoint="/upload/thumbnail"
                      accept="image/*"
                      label="Upload Banner"
                      onSuccess={(data) => {
                        setCourseForm((prev) => ({ ...prev, thumbnail_url: data.url }));
                        setCourseModalError('');
                      }}
                      onError={(msg) => setCourseModalError(msg)}
                    />
                  </div>
                  {courseForm.thumbnail_url && (
                    <div className="mt-2.5 rounded-xl overflow-hidden border border-blue-200/80 dark:border-slate-700 aspect-video max-w-xs bg-slate-950">
                      <img
                        src={courseForm.thumbnail_url}
                        alt="Course banner preview"
                        className="w-full h-full object-cover object-center"
                      />
                    </div>
                  )}
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={openBuilderAfterCreate}
                    onChange={(e) => setOpenBuilderAfterCreate(e.target.checked)}
                    className="w-4 h-4 accent-blue-600 rounded"
                  />
                  Immediately open Course Builder to add Modules, Lessons, Exercises &amp; Quizzes
                </label>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setCourseModalOpen(false)}
                    className="px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={creatingCourse}
                    className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm px-5 py-2.5 rounded-xl shadow-sm transition cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    {creatingCourse
                      ? 'Creating...'
                      : openBuilderAfterCreate
                        ? 'Create & Build Content'
                        : 'Create Course'}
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