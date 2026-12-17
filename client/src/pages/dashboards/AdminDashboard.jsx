import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Layers,
  Award,
  BookOpen,
  Flag,
  Tag,
  Activity,
  Settings,
  CheckCircle2,
  AlertCircle,
  Trash2,
  Plus,
  ExternalLink,
  Search,
  X,
  GraduationCap,
  UserPlus,
  Eye,
  EyeOff,
  Check,
  ArrowRight,
  ClipboardList,
  Sparkles,
} from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import DashboardLayout from '../../components/DashboardLayout';
import RefreshButton from '../../components/RefreshButton';
import FileUploadButton from '../../components/FileUploadButton';
import AccountSettingsPanel from '../../components/AccountSettingsPanel';
import CourseBrandIcon from '../../components/CourseBrandIcon';
import AiAssistantDrawer from '../../components/AiAssistantDrawer';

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

const TAB_META = {
  overview: {
    title: 'Overview',
    subtitle: 'Live platform metrics, interactive analytics charts, and quick moderation shortcuts.',
  },
  users: {
    title: 'Users & Roles',
    subtitle: 'Manage student, instructor, and administrator accounts across AB Education.',
  },
  courses: {
    title: 'Courses',
    subtitle: 'Inspect, publish, moderate, and create structured interactive courses.',
  },
  enrollments: {
    title: 'Enrolled Students',
    subtitle: 'Track real learner enrollments, lesson completion, and course progress.',
  },
  categories: {
    title: 'Categories',
    subtitle: 'Organize curriculum tracks and learning categories.',
  },
  certificates: {
    title: 'Certificates',
    subtitle: 'Verify issued QR graduation diplomas across all courses.',
  },
  reports: {
    title: 'Content Moderation',
    subtitle: 'Review and resolve flagged lessons, exercises, quizzes, or courses.',
  },
  activity: {
    title: 'System Activity',
    subtitle: 'Chronological stream of platform registrations, enrollments, exams, and certificates.',
  },
  settings: {
    title: 'Account Settings',
    subtitle: 'Manage your administrator profile, security password, and alert preferences.',
  },
};

function getActivityIcon(category) {
  switch (category) {
    case 'user':
      return Users;
    case 'course':
      return Layers;
    case 'enrollment':
      return GraduationCap;
    case 'exam':
      return ClipboardList;
    case 'certificate':
      return Award;
    case 'report':
      return Flag;
    default:
      return Activity;
  }
}

function UserAvatar({ name, avatarUrl, size = 'md' }) {
  const [failedUrl, setFailedUrl] = useState(null);

  const initials = (name || 'AB')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const sizeClass = size === 'sm' ? 'w-8 h-8 text-[11px]' : 'w-10 h-10 text-xs';
  const showImage = Boolean(avatarUrl && failedUrl !== avatarUrl);

  if (showImage) {
    return (
      <img
        src={avatarUrl}
        alt={name || 'User'}
        referrerPolicy="no-referrer"
        onError={() => setFailedUrl(avatarUrl)}
        className={`${sizeClass} rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full bg-[#e0e9f8] dark:bg-blue-950 border border-[#c5d7f2] dark:border-blue-800 text-[#122652] dark:text-yellow-300 font-bold flex items-center justify-center shrink-0`}
    >
      {initials}
    </div>
  );
}

function CircularMetricRing({
  percent,
  label,
  sublabel,
  strokeColor = '#2563EB',
  tooltipTitle,
  tooltipRows = [],
  onClick,
}) {
  const [hovered, setHovered] = useState(false);

  const safePct = Math.max(0, Math.min(100, Number(percent) || 0));
  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (safePct / 100) * circumference;

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={(e) => {
        if (onClick && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          onClick();
        }
      }}
      className={`relative flex items-center gap-4 p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border transition dash-float-card ${
        hovered
          ? 'border-blue-400 bg-[#e0e9f8]/40 dark:bg-slate-800'
          : 'border-slate-200/70 dark:border-slate-700'
      } ${onClick ? 'cursor-pointer' : ''}`}
    >
      {hovered && tooltipRows.length > 0 && (
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full z-30 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl px-3.5 py-2.5 min-w-44 pointer-events-none">
          <p className="text-xs font-extrabold text-slate-900 dark:text-white mb-1">
            {tooltipTitle || label}
          </p>
          <div className="space-y-0.5">
            {tooltipRows.map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between gap-4 text-[11px]"
              >
                <span className="text-slate-500 dark:text-slate-400">{row.label}</span>
                <span className="font-extrabold text-blue-700 dark:text-yellow-400">
                  {row.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="relative w-20 h-20 shrink-0">
        <svg viewBox="0 0 84 84" className="w-full h-full -rotate-90">
          <circle
            cx="42"
            cy="42"
            r={radius}
            fill="none"
            stroke="currentColor"
            strokeWidth={hovered ? '9.5' : '8'}
            className="text-slate-200 dark:text-slate-700 transition-all duration-200"
          />
          <circle
            cx="42"
            cy="42"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth={hovered ? '9.5' : '8'}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-all duration-300"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-sm font-extrabold text-slate-900 dark:text-white">{safePct}%</span>
        </div>
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate">{label}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{sublabel}</p>
        {onClick && (
          <p className="text-[11px] font-bold text-blue-700 dark:text-yellow-400 mt-1">
            {hovered ? 'Click to view details →' : 'Hover for details'}
          </p>
        )}
      </div>
    </div>
  );
}

async function fetchAllAdminPayload(forceFresh = false) {
  const config = forceFresh ? { params: { _t: new Date().getTime() } } : undefined;
  const [statsRes, usersRes, coursesRes, enrollmentsRes, catRes, certRes, reportsRes, activityRes] =
    await Promise.all([
      api.get('/admin/stats', config),
      api.get('/admin/users', config),
      api.get('/admin/courses', config),
      api.get('/admin/enrollments', config).catch(() => ({ data: { enrollments: [] } })),
      api.get('/admin/categories', config),
      api.get('/admin/certificates', config),
      api.get('/admin/reports', config),
      api.get('/admin/activity', config).catch(() => ({ data: { activities: [] } })),
    ]);

  return {
    stats: statsRes.data.stats || null,
    categoryBreakdown: statsRes.data.categoryBreakdown || [],
    users: usersRes.data.users || [],
    courses: coursesRes.data.courses || [],
    enrollments: enrollmentsRes.data.enrollments || [],
    categories: catRes.data.categories || [],
    certificates: certRes.data.certificates || [],
    reports: reportsRes.data.reports || [],
    activities: activityRes.data.activities || [],
  };
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const refreshTimerRef = useRef(null);

  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [justRefreshed, setJustRefreshed] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);
  const [feedback, setFeedback] = useState({ type: '', text: '' });
  const [aiOpen, setAiOpen] = useState(false);

  // Data States
  const [stats, setStats] = useState(null);
  const [categoryBreakdown, setCategoryBreakdown] = useState([]);
  const [users, setUsers] = useState([]);
  const [courses, setCourses] = useState([]);
  const [enrollments, setEnrollments] = useState([]);
  const [categories, setCategories] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [reports, setReports] = useState([]);
  const [activities, setActivities] = useState([]);

  // Interactive Chart Hover States
  const [hoveredBarKey, setHoveredBarKey] = useState(null);
  const [hoveredRoleKey, setHoveredRoleKey] = useState(null);

  // Filters & Category Form
  const [userSearch, setUserSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const [courseSearch, setCourseSearch] = useState('');
  const [courseCatFilter, setCourseCatFilter] = useState('all');
  const [courseStatusFilter, setCourseStatusFilter] = useState('all');

  const [enrollmentCourseFilter, setEnrollmentCourseFilter] = useState('all');
  const [enrollmentSearch, setEnrollmentSearch] = useState('');

  const [certSearch, setCertSearch] = useState('');
  const [activityFilter, setActivityFilter] = useState('all');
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

  const applyPayload = (payload) => {
    setStats(payload.stats);
    setCategoryBreakdown(payload.categoryBreakdown);
    setUsers(payload.users);
    setCourses(payload.courses);
    setEnrollments(payload.enrollments);
    setCategories(payload.categories);
    setCertificates(payload.certificates);
    setReports(payload.reports);
    setActivities(payload.activities);
    setLastSyncedAt(new Date());
  };

  useEffect(() => {
    let isMounted = true;

    const loadInitial = async () => {
      try {
        const payload = await fetchAllAdminPayload(false);
        if (!isMounted) return;
        applyPayload(payload);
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

    loadInitial();

    return () => {
      isMounted = false;
      if (refreshTimerRef.current) {
        window.clearTimeout(refreshTimerRef.current);
      }
    };
  }, []);

  const handleRefresh = async () => {
    if (refreshing) return;
    setRefreshing(true);
    setJustRefreshed(false);
    const minimumRefreshTime = new Promise((resolve) => window.setTimeout(resolve, 450));

    try {
      const [payload] = await Promise.all([fetchAllAdminPayload(true), minimumRefreshTime]);
      applyPayload(payload);
      setJustRefreshed(true);
      if (refreshTimerRef.current) window.clearTimeout(refreshTimerRef.current);
      refreshTimerRef.current = window.setTimeout(() => setJustRefreshed(false), 2000);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err.response?.data?.message || 'Failed to refresh platform records.',
      });
    } finally {
      setRefreshing(false);
    }
  };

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
  // CRUD HANDLERS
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
      await handleRefresh();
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
      await handleRefresh();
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
      await handleRefresh();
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
      await handleRefresh();
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Failed to delete user.');
    }
  };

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
      await handleRefresh();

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
      await handleRefresh();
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
      await handleRefresh();
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Failed to delete course.');
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.name.trim()) return;
    setCreatingCat(true);
    try {
      await api.post('/admin/categories', newCategory);
      setNewCategory({ name: '', description: '' });
      showNotice('success', 'Category created successfully!');
      await handleRefresh();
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
      await handleRefresh();
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Failed to delete category.');
    }
  };

  const handleUpdateReport = async (reportId, status) => {
    try {
      await api.patch(`/admin/reports/${reportId}`, { status });
      showNotice('success', `Report #${reportId} marked as ${status}.`);
      await handleRefresh();
    } catch (err) {
      showNotice('error', err.response?.data?.message || 'Failed to update report.');
    }
  };

  // ==========================================
  // COMPUTED FILTERS & ANALYTICS METRICS
  // ==========================================
  const filteredUsers = users.filter((u) => {
    const matchesRole = roleFilter === 'all' || u.role === roleFilter;
    const matchesStatus =
      statusFilter === 'all' ||
      (statusFilter === 'active' && u.is_active) ||
      (statusFilter === 'suspended' && !u.is_active);
    const query = userSearch.trim().toLowerCase();
    const matchesQuery =
      !query ||
      u.full_name.toLowerCase().includes(query) ||
      u.email.toLowerCase().includes(query);
    return matchesRole && matchesStatus && matchesQuery;
  });

  const filteredCourses = courses.filter((c) => {
    const matchesCat =
      courseCatFilter === 'all' || String(c.category_id) === String(courseCatFilter);
    const matchesStatus = courseStatusFilter === 'all' || c.status === courseStatusFilter;
    const query = courseSearch.trim().toLowerCase();
    const matchesQuery =
      !query ||
      c.title.toLowerCase().includes(query) ||
      c.instructor_name.toLowerCase().includes(query);
    return matchesCat && matchesStatus && matchesQuery;
  });

  const filteredEnrollments = enrollments.filter((en) => {
    const matchesCourse =
      enrollmentCourseFilter === 'all' ||
      String(en.course_id) === String(enrollmentCourseFilter);
    const query = enrollmentSearch.trim().toLowerCase();
    const matchesQuery =
      !query ||
      en.student_name.toLowerCase().includes(query) ||
      en.student_email.toLowerCase().includes(query) ||
      en.course_title.toLowerCase().includes(query);
    return matchesCourse && matchesQuery;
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

  const filteredActivities = activities.filter(
    (act) => activityFilter === 'all' || act.category === activityFilter
  );

  // Analytics Chart Datasets
  const platformBarData = [
    { key: 'students', label: 'Students', count: stats?.total_students || 0 },
    { key: 'instructors', label: 'Instructors', count: stats?.total_instructors || 0 },
    { key: 'courses', label: 'Courses', count: stats?.total_courses || 0 },
    { key: 'lessons', label: 'Lessons', count: stats?.total_lessons || 0 },
    { key: 'enrollments', label: 'Enrollments', count: stats?.total_enrollments || 0 },
    { key: 'certificates', label: 'Certificates', count: stats?.total_certificates || 0 },
  ];

  const rawMaxCount = Math.max(4, ...platformBarData.map((d) => d.count));
  const chartMax = Math.ceil(rawMaxCount / 4) * 4;
  const yTicks = [chartMax, (chartMax * 3) / 4, chartMax / 2, chartMax / 4, 0];

  const totalAccounts = Math.max(1, stats?.total_users || 0);
  const studentSharePct = Math.round(((stats?.total_students || 0) / totalAccounts) * 100);
  const instructorSharePct = Math.round(((stats?.total_instructors || 0) / totalAccounts) * 100);
  const adminSharePct = Math.max(0, 100 - studentSharePct - instructorSharePct);

  const publishedRatePct =
    stats?.total_courses > 0
      ? Math.round(((stats?.published_courses || 0) / stats.total_courses) * 100)
      : 0;
  const completedEnrollCount = enrollments.filter((e) => e.status === 'completed').length;
  const activeEnrollCount = Math.max(0, enrollments.length - completedEnrollCount);
  const completionRatePct =
    enrollments.length > 0 ? Math.round((completedEnrollCount / enrollments.length) * 100) : 0;

  const maxCategoryEnrollments = Math.max(
    1,
    ...categoryBreakdown.map((item) => item.enrollment_count)
  );

  // Live Context Summary for Admin AI Platform Analyst
  const pendingReportsList = reports.filter((r) => r.status === 'pending');
  const draftCoursesList = courses.filter((c) => c.status !== 'published');
  const adminAiSnapshot = [
    `Administrator: ${user?.full_name || 'Admin'}`,
    `Users: ${stats?.total_users || 0} total (${stats?.total_students || 0} students, ${stats?.total_instructors || 0} instructors, ${stats?.total_admins || 0} admins).`,
    `Courses: ${stats?.total_courses || 0} total (${stats?.published_courses || 0} published, ${stats?.draft_courses || 0} draft), ${stats?.total_lessons || 0} lessons.`,
    `Enrollments & Outcomes: ${stats?.total_enrollments || 0} total enrollments (${completedEnrollCount} completed, ${completionRatePct}% completion rate), ${stats?.total_certificates || 0} QR certificates issued.`,
    draftCoursesList.length > 0
      ? `Draft Courses Pending Review:\n${draftCoursesList
          .slice(0, 8)
          .map((c) => `- ${c.title} by ${c.instructor_name} (${c.lesson_count} lessons)`)
          .join('\n')}`
      : 'Draft Courses: None pending.',
    pendingReportsList.length > 0
      ? `Open Moderation Reports (${pendingReportsList.length}):\n${pendingReportsList
          .slice(0, 8)
          .map((r) => `- [${r.target_type} #${r.target_id}] by ${r.reporter_name}: ${r.reason}`)
          .join('\n')}`
      : 'Open Moderation Reports: 0 (All clear).',
  ].join('\n\n');

  // Interactive Multi-Segment Donut Chart Data
  const donutRadius = 46;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const studentArc = (studentSharePct / 100) * donutCircumference;
  const instructorArc = (instructorSharePct / 100) * donutCircumference;
  const adminArc = (adminSharePct / 100) * donutCircumference;

  const roleSegments = [
    {
      key: 'student',
      label: 'Students',
      count: stats?.total_students || 0,
      pct: studentSharePct,
      color: '#2563EB',
      dotClass: 'bg-blue-600',
      arc: studentArc,
      offset: 0,
    },
    {
      key: 'instructor',
      label: 'Instructors',
      count: stats?.total_instructors || 0,
      pct: instructorSharePct,
      color: '#FACC15',
      dotClass: 'bg-yellow-400',
      arc: instructorArc,
      offset: -studentArc,
    },
    {
      key: 'admin',
      label: 'Admins',
      count: stats?.total_admins || 0,
      pct: adminSharePct,
      color: '#10B981',
      dotClass: 'bg-emerald-500',
      arc: adminArc,
      offset: -(studentArc + instructorArc),
    },
  ];

  const activeHoveredRole = roleSegments.find((seg) => seg.key === hoveredRoleKey) || null;

  const handleJumpToRoleUsers = (roleKey) => {
    setRoleFilter(roleKey);
    setActiveTab('users');
  };

  // Sidebar Navigation Sections
  const sidebarSections = [
    {
      title: 'Administration',
      items: [
        { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'users', label: 'Users & Roles', icon: Users, badge: users.length || null },
        { id: 'courses', label: 'Courses', icon: Layers, badge: courses.length || null },
        {
          id: 'enrollments',
          label: 'Enrolled Students',
          icon: GraduationCap,
          badge: enrollments.length || null,
        },
        { id: 'categories', label: 'Categories', icon: Tag },
        { id: 'certificates', label: 'Certificates', icon: Award },
        {
          id: 'reports',
          label: 'Moderation',
          icon: Flag,
          badge: stats?.pending_reports > 0 ? stats.pending_reports : null,
        },
        { id: 'activity', label: 'System Activity', icon: Activity },
      ],
    },
    {
      title: 'Account',
      items: [{ id: 'settings', label: 'Account Settings', icon: Settings }],
    },
  ];

  const currentMeta = TAB_META[activeTab] || TAB_META.overview;

  const headerActions = (
    <>
      {lastSyncedAt && (
        <span className="hidden sm:inline text-[11px] font-medium text-slate-400 mr-1">
          Synced{' '}
          {lastSyncedAt.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          })}
        </span>
      )}
      <RefreshButton
        onClick={handleRefresh}
        loading={refreshing}
        justRefreshed={justRefreshed}
      />
      <button
        type="button"
        onClick={() => setAiOpen(true)}
        className="inline-flex items-center gap-1.5 bg-amber-100 hover:bg-amber-200/90 dark:bg-yellow-400/15 dark:hover:bg-yellow-400/25 border border-amber-300/80 dark:border-yellow-500/35 text-amber-950 dark:text-yellow-300 font-bold text-xs px-3.5 py-2 rounded-xl transition cursor-pointer"
      >
        <Sparkles className="w-3.5 h-3.5 text-amber-700 dark:text-yellow-400" />
        AI Analyst
      </button>
      {activeTab === 'users' && (
        <button
          type="button"
          onClick={openAddUserModal}
          className="inline-flex items-center gap-1.5 bg-[#1e40af] hover:bg-blue-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition cursor-pointer"
        >
          <UserPlus className="w-3.5 h-3.5 text-yellow-400" />
          Add New User
        </button>
      )}
      {(activeTab === 'overview' || activeTab === 'courses') && (
        <button
          type="button"
          onClick={openCreateCourseModal}
          className="inline-flex items-center gap-1.5 bg-[#1e40af] hover:bg-blue-700 text-white font-bold text-xs px-3.5 py-2 rounded-xl transition cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5 text-yellow-400" />
          New Course
        </button>
      )}
    </>
  );

  return (
    <DashboardLayout
      sections={sidebarSections}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      pageTitle={currentMeta.title}
      pageSubtitle={currentMeta.subtitle}
      headerActions={headerActions}
      roleBadgeText="Full Platform Access"
    >
      {/* Global Feedback Banner */}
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

      {loading && activeTab !== 'settings' ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-12 text-center text-sm text-slate-500">
          Loading platform records...
        </div>
      ) : (
        <>
          {/* ==========================================
              TAB 1: OVERVIEW & VISUAL ANALYTICS
              ========================================== */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Clean Borderless White KPI Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  {
                    label: `Users • ${stats?.total_students || 0} students, ${stats?.total_instructors || 0} instructors`,
                    value: stats?.total_users ?? 0,
                    icon: Users,
                    onClick: () => setActiveTab('users'),
                  },
                  {
                    label: `Courses • ${stats?.published_courses || 0} published, ${stats?.draft_courses || 0} draft`,
                    value: stats?.total_courses ?? 0,
                    icon: BookOpen,
                    onClick: () => setActiveTab('courses'),
                  },
                  {
                    label: `Enrollments • ${completedEnrollCount} completed`,
                    value: stats?.total_enrollments ?? 0,
                    icon: GraduationCap,
                    onClick: () => setActiveTab('enrollments'),
                  },
                  {
                    label: `Needs Attention • ${stats?.pending_reports || 0} open reports`,
                    value: stats?.pending_reports ?? 0,
                    icon: Flag,
                    onClick: () => setActiveTab('reports'),
                  },
                ].map((card) => {
                  const Icon = card.icon;
                  return (
                    <button
                      key={card.label}
                      type="button"
                      onClick={card.onClick}
                      className="text-left bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-5 flex items-center justify-between gap-4 dash-float-card cursor-pointer"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                          {card.label}
                        </p>
                        <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1.5">
                          {card.value}
                        </p>
                      </div>
                      <div className="w-11 h-11 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700 text-[#1e40af] dark:text-yellow-400 flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Row 2: Interactive Platform Totals Bar Chart + Moderation Shortcuts */}
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-5 dash-float-panel">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                        Platform Totals
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Hover any bar to inspect live MySQL totals
                      </p>
                    </div>
                    <span className="text-xs font-bold text-blue-700 dark:text-yellow-400">
                      Live counts
                    </span>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <div className="flex flex-col justify-between text-[11px] font-mono text-slate-400 pb-7 pr-1 text-right min-w-7">
                      {yTicks.map((tick) => (
                        <span key={tick}>{tick}</span>
                      ))}
                    </div>

                    <div className="flex-1 relative">
                      <div className="absolute inset-x-0 top-0 bottom-7 flex flex-col justify-between pointer-events-none">
                        {yTicks.map((tick) => (
                          <div
                            key={tick}
                            className="border-t border-dashed border-slate-200/90 dark:border-slate-800 w-full"
                          />
                        ))}
                      </div>

                      <div className="relative z-10 grid grid-cols-6 gap-2 sm:gap-4 h-56 items-end pb-7">
                        {platformBarData.map((bar) => {
                          const heightPct =
                            bar.count > 0 ? Math.max(8, Math.round((bar.count / chartMax) * 100)) : 2;
                          const isHovered = hoveredBarKey === bar.key;
                          return (
                            <div
                              key={bar.key}
                              onMouseEnter={() => setHoveredBarKey(bar.key)}
                              onMouseLeave={() => setHoveredBarKey(null)}
                              className={`relative h-full flex flex-col justify-end items-center rounded-xl px-1 transition ${
                                isHovered ? 'bg-[#e0e9f8]/70 dark:bg-slate-800/60' : ''
                              }`}
                            >
                              {isHovered && (
                                <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full z-20 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg px-3 py-2 text-left whitespace-nowrap pointer-events-none">
                                  <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                                    {bar.label}
                                  </p>
                                  <p className="text-xs font-bold text-blue-700 dark:text-yellow-400">
                                    count : {bar.count}
                                  </p>
                                </div>
                              )}

                              <div
                                className={`w-7 sm:w-10 rounded-t-lg transition-all duration-300 ${
                                  isHovered
                                    ? 'bg-yellow-400'
                                    : 'bg-[#1e40af] dark:bg-blue-500'
                                }`}
                                style={{ height: `${heightPct}%` }}
                              />

                              <span className="absolute -bottom-6 text-[10px] sm:text-xs font-semibold text-slate-600 dark:text-slate-300 truncate max-w-full">
                                {bar.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Moderation & Shortcuts Card + AI Platform Analyst Launcher */}
                <div className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 flex flex-col justify-between gap-4 dash-float-panel">
                  <div className="space-y-3">
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                      Moderation &amp; Shortcuts
                    </h2>

                    <div className="divide-y divide-slate-100 dark:divide-slate-800">
                      {[
                        {
                          label: 'Course Approvals',
                          count: stats?.draft_courses || 0,
                          icon: BookOpen,
                          tab: 'courses',
                        },
                        {
                          label: 'Open Content Reports',
                          count: stats?.pending_reports || 0,
                          icon: Flag,
                          tab: 'reports',
                        },
                        {
                          label: 'User Directory',
                          count: stats?.total_users || 0,
                          icon: Users,
                          tab: 'users',
                        },
                        {
                          label: 'Enrolled Students',
                          count: enrollments.length,
                          icon: GraduationCap,
                          tab: 'enrollments',
                        },
                        {
                          label: 'Issued Certificates',
                          count: stats?.total_certificates || 0,
                          icon: Award,
                          tab: 'certificates',
                        },
                        {
                          label: 'System Activity',
                          count: activities.length,
                          icon: Activity,
                          tab: 'activity',
                        },
                      ].map((shortcut) => {
                        const Icon = shortcut.icon;
                        return (
                          <button
                            key={shortcut.label}
                            type="button"
                            onClick={() => setActiveTab(shortcut.tab)}
                            className="w-full py-2.5 flex items-center justify-between gap-3 text-sm hover:bg-slate-50 dark:hover:bg-slate-800/50 px-2 rounded-xl transition cursor-pointer"
                          >
                            <span className="flex items-center gap-2.5 font-semibold text-slate-700 dark:text-slate-200">
                              <Icon className="w-4 h-4 text-[#1e40af] dark:text-yellow-400" />
                              <span>{shortcut.label}</span>
                            </span>
                            <span className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 dark:text-slate-400">
                              <span>{shortcut.count}</span>
                              <ArrowRight className="w-3.5 h-3.5 text-slate-400 dark:text-yellow-400" />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Compact Admin AI Analyst Shortcut */}
                  <button
                    type="button"
                    onClick={() => setAiOpen(true)}
                    className="w-full p-3.5 rounded-2xl bg-[#e0e9f8]/70 hover:bg-[#e0e9f8] dark:bg-slate-800/80 dark:hover:bg-slate-800 border border-[#c5d7f2] dark:border-slate-700 flex items-center justify-between gap-3 text-left transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-yellow-400/15 text-amber-800 dark:text-yellow-400 flex items-center justify-center shrink-0">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold text-[#122652] dark:text-white truncate">
                          AI Platform Analyst
                        </p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate">
                          Audit KPIs, drafts &amp; moderation reports
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-[#1e40af] dark:text-yellow-400 shrink-0" />
                  </button>
                </div>
              </div>

              {/* Row 3: Interactive Circular Donut Analytics + Category Enrollments */}
              <div className="grid lg:grid-cols-12 gap-6">
                <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-5 dash-float-panel">
                  <div>
                    <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                      User &amp; Performance Rings
                    </h2>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Hover any ring or segment to inspect details &amp; click to filter
                    </p>
                  </div>

                  <div className="relative flex flex-col sm:flex-row items-center gap-5 p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700">
                    {activeHoveredRole && (
                      <div className="absolute -top-2 left-1/2 -translate-x-1/2 -translate-y-full z-30 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl px-3.5 py-2.5 min-w-44 pointer-events-none">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`w-2.5 h-2.5 rounded-full ${activeHoveredRole.dotClass}`} />
                          <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                            {activeHoveredRole.label}
                          </p>
                        </div>
                        <p className="text-xs font-bold text-blue-700 dark:text-yellow-400">
                          {activeHoveredRole.count} accounts ({activeHoveredRole.pct}%)
                        </p>
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          Click to view {activeHoveredRole.label.toLowerCase()} →
                        </p>
                      </div>
                    )}

                    <div className="relative w-28 h-28 shrink-0">
                      <svg viewBox="0 0 112 112" className="w-full h-full -rotate-90">
                        <circle
                          cx="56"
                          cy="56"
                          r={donutRadius}
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="12"
                          className="text-slate-200 dark:text-slate-700"
                        />
                        {roleSegments.map((seg) => {
                          const isSegHovered = hoveredRoleKey === seg.key;
                          const isDimmed = hoveredRoleKey && !isSegHovered;
                          return (
                            <circle
                              key={seg.key}
                              cx="56"
                              cy="56"
                              r={donutRadius}
                              fill="none"
                              stroke={seg.color}
                              strokeWidth={isSegHovered ? '15' : '12'}
                              strokeDasharray={`${seg.arc} ${donutCircumference}`}
                              strokeDashoffset={seg.offset}
                              onMouseEnter={() => setHoveredRoleKey(seg.key)}
                              onMouseLeave={() => setHoveredRoleKey(null)}
                              onClick={() => handleJumpToRoleUsers(seg.key)}
                              className={`cursor-pointer transition-all duration-200 ${
                                isDimmed ? 'opacity-35' : 'opacity-100'
                              }`}
                            />
                          );
                        })}
                      </svg>
                      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center px-2">
                        <span className="text-lg font-extrabold text-slate-900 dark:text-white leading-tight">
                          {activeHoveredRole
                            ? `${activeHoveredRole.pct}%`
                            : stats?.total_users || 0}
                        </span>
                        <span className="text-[10px] font-bold uppercase text-slate-500 truncate max-w-full">
                          {activeHoveredRole ? activeHoveredRole.label : 'Users'}
                        </span>
                      </div>
                    </div>

                    <div className="flex-1 w-full space-y-1.5 text-xs">
                      {roleSegments.map((seg) => {
                        const isSegHovered = hoveredRoleKey === seg.key;
                        return (
                          <button
                            key={seg.key}
                            type="button"
                            onMouseEnter={() => setHoveredRoleKey(seg.key)}
                            onMouseLeave={() => setHoveredRoleKey(null)}
                            onClick={() => handleJumpToRoleUsers(seg.key)}
                            className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded-lg transition cursor-pointer ${
                              isSegHovered
                                ? 'bg-white dark:bg-slate-900 shadow-xs ring-1 ring-blue-500/40'
                                : 'hover:bg-white/70 dark:hover:bg-slate-900/60'
                            }`}
                          >
                            <span className="flex items-center gap-2 font-semibold text-slate-700 dark:text-slate-200">
                              <span className={`w-2.5 h-2.5 rounded-full ${seg.dotClass}`} />
                              {seg.label}
                            </span>
                            <span className="font-extrabold text-slate-900 dark:text-white">
                              {seg.count} ({seg.pct}%)
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 lg:grid-cols-1 gap-3">
                    <CircularMetricRing
                      percent={publishedRatePct}
                      label="Published Courses"
                      sublabel={`${stats?.published_courses || 0} of ${stats?.total_courses || 0} live`}
                      strokeColor="#2563EB"
                      tooltipTitle="Course Publishing Status"
                      tooltipRows={[
                        { label: 'Published', value: stats?.published_courses || 0 },
                        { label: 'Drafts', value: stats?.draft_courses || 0 },
                        { label: 'Live Ratio', value: `${publishedRatePct}%` },
                      ]}
                      onClick={() => setActiveTab('courses')}
                    />
                    <CircularMetricRing
                      percent={completionRatePct}
                      label="Enrollment Completion"
                      sublabel={`${completedEnrollCount} of ${enrollments.length} completed`}
                      strokeColor="#10B981"
                      tooltipTitle="Learner Completion Rate"
                      tooltipRows={[
                        { label: 'Completed', value: completedEnrollCount },
                        { label: 'In Progress', value: activeEnrollCount },
                        { label: 'Completion Rate', value: `${completionRatePct}%` },
                      ]}
                      onClick={() => setActiveTab('enrollments')}
                    />
                  </div>
                </div>

                {/* Category Enrollments */}
                <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-5 dash-float-panel">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                        Enrollments &amp; Courses by Category
                      </h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                        Real-time track popularity across all subjects
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab('categories')}
                      className="text-xs font-bold text-blue-700 dark:text-yellow-400 hover:underline cursor-pointer"
                    >
                      Manage →
                    </button>
                  </div>

                  {categoryBreakdown.length === 0 ? (
                    <p className="text-sm text-slate-500 py-8 text-center">No categories found.</p>
                  ) : (
                    <div className="space-y-3">
                      {categoryBreakdown.map((item) => {
                        const widthPct = Math.max(
                          6,
                          Math.round((item.enrollment_count / maxCategoryEnrollments) * 100)
                        );
                        return (
                          <div
                            key={item.id}
                            className="p-3.5 rounded-xl bg-slate-50/70 dark:bg-slate-800/60 border border-slate-200/70 dark:border-slate-700 flex items-center gap-3.5 dash-float-card"
                          >
                            <CourseBrandIcon
                              categoryName={item.name}
                              title={item.name}
                              size="sm"
                            />
                            <div className="flex-1 min-w-0 space-y-1.5">
                              <div className="flex items-center justify-between text-xs font-semibold gap-2">
                                <span className="text-slate-900 dark:text-white truncate">
                                  {item.name}
                                </span>
                                <span className="text-slate-500 shrink-0">
                                  {item.course_count} courses •{' '}
                                  <strong className="text-blue-700 dark:text-yellow-400">
                                    {item.enrollment_count} enrolled
                                  </strong>
                                </span>
                              </div>
                              <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                <div
                                  className="h-full bg-[#1e40af] dark:bg-yellow-400 rounded-full transition-all duration-300"
                                  style={{
                                    width: `${item.enrollment_count > 0 ? widthPct : 0}%`,
                                  }}
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==========================================
              TAB 2: USERS & ROLES MANAGEMENT (SAFE AVATARS)
              ========================================== */}
          {activeTab === 'users' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden dash-float-panel">
              <div className="p-5 border-b border-slate-200/80 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search by name or email..."
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All roles ({users.length})</option>
                    <option value="student">Students</option>
                    <option value="instructor">Instructors</option>
                    <option value="admin">Admins</option>
                  </select>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All statuses</option>
                    <option value="active">Active</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-800/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-700">
                    <tr>
                      <th className="px-5 py-3.5">User</th>
                      <th className="px-5 py-3.5">Email</th>
                      <th className="px-5 py-3.5">Role</th>
                      <th className="px-5 py-3.5">Status</th>
                      <th className="px-5 py-3.5">Joined</th>
                      <th className="px-5 py-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {filteredUsers.map((item) => {
                      const isSelf = item.id === user?.id;
                      return (
                        <tr
                          key={item.id}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3">
                              <UserAvatar name={item.full_name} avatarUrl={item.avatar_url} />
                              <div className="min-w-0">
                                <p className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                                  <span className="truncate">{item.full_name}</span>
                                  {isSelf && (
                                    <span className="text-[10px] font-bold uppercase px-1.5 py-0.5 rounded bg-amber-100 text-amber-950 border border-amber-200 shrink-0">
                                      You
                                    </span>
                                  )}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                  {item.role === 'instructor'
                                    ? `${item.created_courses} courses created`
                                    : `${item.enrolled_courses} courses enrolled`}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-xs text-slate-600 dark:text-slate-300">
                            {item.email}
                          </td>
                          <td className="px-5 py-3.5">
                            <select
                              disabled={isSelf}
                              value={item.role}
                              onChange={(e) => handleRoleChange(item, e.target.value)}
                              className="px-2.5 py-1.5 border border-slate-200 dark:border-slate-700 rounded-lg text-xs font-bold capitalize bg-white dark:bg-slate-800 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                              <option value="student">student</option>
                              <option value="instructor">instructor</option>
                              <option value="admin">admin</option>
                            </select>
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                                item.is_active
                                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-amber-50 dark:bg-yellow-400/20 border-amber-300 dark:border-yellow-500/40 text-amber-950 dark:text-yellow-300'
                              }`}
                            >
                              {item.is_active ? 'Active' : 'Suspended'}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">
                            {new Date(item.created_at).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric',
                            })}
                          </td>
                          <td className="px-5 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                            <button
                              type="button"
                              disabled={isSelf}
                              onClick={() => handleToggleActive(item)}
                              className="text-xs font-bold text-blue-700 dark:text-yellow-400 hover:bg-[#e0e9f8] dark:hover:bg-slate-800 disabled:opacity-40 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                            >
                              {item.is_active ? 'Suspend' : 'Activate'}
                            </button>
                            <button
                              type="button"
                              disabled={isSelf}
                              onClick={() => handleDeleteUser(item)}
                              className="text-xs font-semibold text-slate-500 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-yellow-300 disabled:opacity-40 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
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
              TAB 3: COURSES MANAGEMENT
              ========================================== */}
          {activeTab === 'courses' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden dash-float-panel">
              <div className="p-5 border-b border-slate-200/80 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={courseSearch}
                    onChange={(e) => setCourseSearch(e.target.value)}
                    placeholder="Search courses or instructors..."
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <select
                    value={courseCatFilter}
                    onChange={(e) => setCourseCatFilter(e.target.value)}
                    className="px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All categories</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={courseStatusFilter}
                    onChange={(e) => setCourseStatusFilter(e.target.value)}
                    className="px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="all">All statuses</option>
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>

              {filteredCourses.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  No matching courses found.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-800/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-700">
                      <tr>
                        <th className="px-5 py-3.5">Course</th>
                        <th className="px-5 py-3.5">Instructor</th>
                        <th className="px-5 py-3.5">Category &amp; Level</th>
                        <th className="px-5 py-3.5">Status</th>
                        <th className="px-5 py-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredCourses.map((c) => (
                        <tr
                          key={c.id}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-3.5">
                              <CourseBrandIcon
                                categoryName={c.category_name}
                                title={c.title}
                                size="md"
                              />
                              <div className="min-w-0">
                                <p className="font-bold text-slate-900 dark:text-white truncate max-w-xs">
                                  {c.title}
                                </p>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                  {c.lesson_count} lessons • {c.exercise_count} labs •{' '}
                                  {c.quiz_count} exams • {c.student_count} students
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                            {c.instructor_name}
                          </td>
                          <td className="px-5 py-3.5">
                            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                              {c.category_name}
                            </p>
                            <span className="text-[11px] font-medium text-slate-500">
                              {c.difficulty}
                              {c.estimated_duration ? ` • ${c.estimated_duration}` : ''}
                            </span>
                          </td>
                          <td className="px-5 py-3.5">
                            <span
                              className={`text-xs font-semibold capitalize px-2.5 py-0.5 rounded-full border ${
                                c.status === 'published'
                                  ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                                  : 'bg-amber-50 dark:bg-yellow-400/20 border-amber-300 dark:border-yellow-500/40 text-amber-950 dark:text-yellow-300'
                              }`}
                            >
                              {c.status}
                            </span>
                          </td>
                          <td className="px-5 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                            <Link
                              to={`/instructor/courses/${c.id}/manage`}
                              className="inline-flex items-center gap-1 text-xs font-bold text-[#122652] dark:text-yellow-300 bg-[#e0e9f8] dark:bg-slate-800 hover:bg-[#1e40af] dark:hover:bg-blue-600 hover:text-white border border-[#c5d7f2] dark:border-slate-700 hover:border-transparent px-2.5 py-1.5 rounded-lg transition"
                            >
                              <Settings className="w-3.5 h-3.5" />
                              Content
                            </Link>
                            <Link
                              to={`/courses/${c.id}`}
                              title="View public course page"
                              className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-yellow-400 hover:bg-[#e0e9f8] dark:hover:bg-slate-800 px-2 py-1.5 rounded-lg transition"
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleToggleCourseStatus(c)}
                              className="text-xs font-bold text-blue-700 dark:text-yellow-400 hover:bg-[#e0e9f8] dark:hover:bg-slate-800 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                            >
                              {c.status === 'published' ? 'Unpublish' : 'Publish'}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCourse(c)}
                              className="text-xs font-semibold text-slate-500 hover:bg-amber-50 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-yellow-300 px-2 py-1.5 rounded-lg transition cursor-pointer"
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
              TAB 4: ENROLLED STUDENTS (SAFE AVATARS + PROGRESS)
              ========================================== */}
          {activeTab === 'enrollments' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden dash-float-panel">
              <div className="p-5 border-b border-slate-200/80 dark:border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-3">
                <select
                  value={enrollmentCourseFilter}
                  onChange={(e) => setEnrollmentCourseFilter(e.target.value)}
                  className="px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs sm:text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 md:w-64"
                >
                  <option value="all">All Courses ({courses.length})</option>
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>

                <div className="relative flex-1 max-w-md">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={enrollmentSearch}
                    onChange={(e) => setEnrollmentSearch(e.target.value)}
                    placeholder="Search student name, email, or course..."
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {filteredEnrollments.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  No enrolled student records found.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-800/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-700">
                      <tr>
                        <th className="px-5 py-3.5">#</th>
                        <th className="px-5 py-3.5">Student</th>
                        <th className="px-5 py-3.5">Course</th>
                        <th className="px-5 py-3.5">Progress</th>
                        <th className="px-5 py-3.5">Status</th>
                        <th className="px-5 py-3.5">Enrolled / Last Active</th>
                        <th className="px-5 py-3.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredEnrollments.map((en, idx) => {
                        const isCompleted = en.status === 'completed';
                        return (
                          <tr
                            key={en.id}
                            className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            <td className="px-5 py-3.5 text-xs font-mono text-slate-400">
                              {idx + 1}
                            </td>
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-3">
                                <UserAvatar
                                  name={en.student_name}
                                  avatarUrl={en.student_avatar}
                                />
                                <div className="min-w-0">
                                  <p className="font-bold text-slate-900 dark:text-white truncate">
                                    {en.student_name}
                                  </p>
                                  <p className="text-xs text-slate-500 truncate">
                                    {en.student_email}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-2.5">
                                <CourseBrandIcon
                                  categoryName={en.category_name}
                                  title={en.course_title}
                                  size="sm"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate max-w-52">
                                    {en.course_title}
                                  </p>
                                  <p className="text-[11px] text-slate-500">
                                    {en.completed_lessons} / {en.total_lessons} lessons
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-3.5 min-w-36">
                              <div className="flex items-center gap-2.5">
                                <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${
                                      isCompleted ? 'bg-emerald-500' : 'bg-[#1e40af]'
                                    }`}
                                    style={{ width: `${en.progress_percent}%` }}
                                  />
                                </div>
                                <span className="text-xs font-bold text-slate-700 dark:text-slate-200 w-9 text-right">
                                  {en.progress_percent}%
                                </span>
                              </div>
                            </td>
                            <td className="px-5 py-3.5">
                              <span
                                className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                                  isCompleted
                                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                                    : 'bg-[#e0e9f8] dark:bg-blue-950/60 border-[#c5d7f2] dark:border-blue-800 text-[#122652] dark:text-blue-300'
                                }`}
                              >
                                {isCompleted ? 'Completed' : 'Active'}
                              </span>
                            </td>
                            <td className="px-5 py-3.5 text-xs text-slate-500 whitespace-nowrap">
                              {new Date(en.last_active_at || en.enrolled_at).toLocaleDateString(
                                'en-US',
                                { month: 'short', day: 'numeric', year: 'numeric' }
                              )}
                            </td>
                            <td className="px-5 py-3.5 text-right whitespace-nowrap">
                              <Link
                                to={`/courses/${en.course_id}`}
                                className="inline-flex items-center gap-1 text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-[#e0e9f8] dark:hover:bg-slate-700 hover:text-[#122652] px-3 py-1.5 rounded-lg transition"
                              >
                                View Course
                              </Link>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ==========================================
              TAB 5: CATEGORIES MANAGEMENT
              ========================================== */}
          {activeTab === 'categories' && (
            <div className="grid lg:grid-cols-12 gap-6 items-start">
              <form
                onSubmit={handleCreateCategory}
                className="lg:col-span-4 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-4 dash-float-panel"
              >
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Add New Category
                </h2>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Category Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newCategory.name}
                    onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                    placeholder="e.g. Python Programming"
                    className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-200 mb-1">
                    Description (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={newCategory.description}
                    onChange={(e) =>
                      setNewCategory({ ...newCategory, description: e.target.value })
                    }
                    placeholder="Short overview of topics in this category..."
                    className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={creatingCat}
                  className="w-full inline-flex items-center justify-center gap-2 bg-[#1e40af] hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm py-2.5 rounded-xl transition cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-yellow-400" />
                  {creatingCat ? 'Creating...' : 'Create Category'}
                </button>
              </form>

              <div className="lg:col-span-8 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden dash-float-panel">
                <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800">
                  <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                    Existing Categories ({categories.length})
                  </h2>
                </div>
                <div className="p-4 sm:p-5 space-y-3">
                  {categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="px-5 py-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 flex items-center justify-between gap-4 dash-float-card"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <CourseBrandIcon categoryName={cat.name} title={cat.name} size="md" />
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-sm text-slate-900 dark:text-white">
                              {cat.name}
                            </span>
                            <span className="text-[11px] font-mono text-slate-500">
                              /{cat.slug}
                            </span>
                            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-yellow-400/20 text-amber-950 dark:text-yellow-300 border border-amber-200/80 dark:border-yellow-500/30">
                              {cat.course_count} courses
                            </span>
                          </div>
                          {cat.description && (
                            <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                              {cat.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-300 hover:bg-amber-50 dark:hover:bg-slate-800 hover:text-slate-950 dark:hover:text-yellow-300 px-2.5 py-1.5 rounded-lg transition cursor-pointer shrink-0"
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
              TAB 6: CERTIFICATES REGISTRY
              ========================================== */}
          {activeTab === 'certificates' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden dash-float-panel">
              <div className="p-5 border-b border-slate-200/80 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Issued Certificates ({certificates.length})
                </h2>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={certSearch}
                    onChange={(e) => setCertSearch(e.target.value)}
                    placeholder="Filter by code, student, course..."
                    className="w-full pl-10 pr-4 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                    <thead className="bg-slate-50 dark:bg-slate-800/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-700">
                      <tr>
                        <th className="px-5 py-3.5">Code</th>
                        <th className="px-5 py-3.5">Student</th>
                        <th className="px-5 py-3.5">Course</th>
                        <th className="px-5 py-3.5">Issued Date</th>
                        <th className="px-5 py-3.5 text-right">Verify</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredCertificates.map((cert) => (
                        <tr
                          key={cert.id}
                          className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                        >
                          <td className="px-5 py-3.5 font-mono text-xs font-bold text-blue-700 dark:text-yellow-400">
                            {cert.certificate_code}
                          </td>
                          <td className="px-5 py-3.5">
                            <div className="flex items-center gap-2.5">
                              <UserAvatar
                                name={cert.student_name}
                                avatarUrl={cert.student_avatar}
                                size="sm"
                              />
                              <div>
                                <p className="font-bold text-slate-900 dark:text-white text-xs">
                                  {cert.student_name}
                                </p>
                                <p className="text-[11px] text-slate-500">{cert.student_email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                            {cert.course_title}
                          </td>
                          <td className="px-5 py-3.5 text-xs text-slate-500">
                            {new Date(cert.issued_at).toLocaleDateString()}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <Link
                              to={`/verify/${cert.certificate_code}`}
                              className="inline-flex items-center gap-1 text-xs font-bold text-blue-700 dark:text-yellow-400 hover:underline"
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
              TAB 7: CONTENT MODERATION REPORTS (WITH AI REVIEW LAUNCHER)
              ========================================== */}
          {activeTab === 'reports' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden dash-float-panel">
              <div className="px-6 py-4 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Reported Learning Content ({reports.length})
                </h2>
                {pendingReportsList.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setAiOpen(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl bg-[#e0e9f8] hover:bg-[#d2e0f6] dark:bg-slate-800 dark:hover:bg-slate-700 text-[#122652] dark:text-yellow-300 border border-[#b8cdf0] dark:border-slate-700 transition cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-[#1e40af] dark:text-yellow-400" />
                    Triage Reports with AI
                  </button>
                )}
              </div>

              {reports.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                  <p className="text-sm font-bold text-slate-900 dark:text-white">All clear!</p>
                  <p className="text-xs text-slate-500">
                    There are currently no reported content items awaiting moderation.
                  </p>
                </div>
              ) : (
                <div className="p-4 sm:p-5 space-y-3">
                  {reports.map((rep) => (
                    <div
                      key={rep.id}
                      className="px-5 py-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4 dash-float-card"
                    >
                      <div className="flex items-start gap-3">
                        <UserAvatar
                          name={rep.reporter_name}
                          avatarUrl={rep.reporter_avatar}
                          size="sm"
                        />
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#e0e9f8] dark:bg-blue-950 text-[#122652] dark:text-blue-300">
                              {rep.target_type} #{rep.target_id}
                            </span>
                            <span
                              className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded-full ${
                                rep.status === 'pending'
                                  ? 'bg-amber-100 text-amber-950 border border-amber-300'
                                  : rep.status === 'resolved'
                                    ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border border-emerald-200'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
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
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        {rep.status !== 'resolved' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateReport(rep.id, 'resolved')}
                            className="text-xs font-bold bg-[#e0e9f8] hover:bg-[#1e40af] dark:bg-slate-800 dark:hover:bg-blue-600 text-[#122652] dark:text-yellow-300 hover:text-white border border-[#c5d7f2] dark:border-slate-700 hover:border-transparent px-3.5 py-1.5 rounded-lg transition cursor-pointer"
                          >
                            Resolve
                          </button>
                        )}
                        {rep.status !== 'dismissed' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateReport(rep.id, 'dismissed')}
                            className="text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-amber-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-3.5 py-1.5 rounded-lg transition cursor-pointer"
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

          {/* ==========================================
              TAB 8: SYSTEM ACTIVITY LOGS (SOFT MUTED FILTER PILLS)
              ========================================== */}
          {activeTab === 'activity' && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden dash-float-panel">
              <div className="p-5 border-b border-slate-200/80 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: 'all', label: 'All Events' },
                    { id: 'user', label: 'Users' },
                    { id: 'course', label: 'Courses' },
                    { id: 'enrollment', label: 'Enrollments' },
                    { id: 'exam', label: 'Exams' },
                    { id: 'certificate', label: 'Certificates' },
                    { id: 'report', label: 'Reports' },
                  ].map((pill) => {
                    const isSelected = activityFilter === pill.id;
                    return (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => setActivityFilter(pill.id)}
                        className={`px-3 py-1.5 rounded-xl text-xs border transition cursor-pointer ${
                          isSelected
                            ? 'bg-[#e0e9f8] dark:bg-slate-800 text-[#122652] dark:text-yellow-300 border-[#b8cdf0] dark:border-slate-700 font-bold'
                            : 'bg-slate-100/80 dark:bg-slate-800/50 text-slate-600 dark:text-slate-300 border-transparent hover:bg-slate-200/70 dark:hover:bg-slate-800 font-semibold'
                        }`}
                      >
                        {pill.label}
                      </button>
                    );
                  })}
                </div>
                <span className="text-xs font-semibold text-slate-500">
                  {filteredActivities.length} events
                </span>
              </div>

              {filteredActivities.length === 0 ? (
                <div className="p-10 text-center text-sm text-slate-500">
                  No system activity events recorded for this filter yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 dark:bg-slate-800/80 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200/80 dark:border-slate-700">
                      <tr>
                        <th className="px-5 py-3.5">Actor</th>
                        <th className="px-5 py-3.5">Action</th>
                        <th className="px-5 py-3.5">Entity / Details</th>
                        <th className="px-5 py-3.5 text-right">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                      {filteredActivities.map((act) => {
                        const Icon = getActivityIcon(act.category);
                        return (
                          <tr
                            key={act.id}
                            className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
                          >
                            <td className="px-5 py-3.5">
                              <div className="flex items-center gap-3">
                                <UserAvatar
                                  name={act.actor_name}
                                  avatarUrl={act.actor_avatar}
                                  size="sm"
                                />
                                <div className="min-w-0">
                                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                    {act.actor_name}
                                  </p>
                                  <p className="text-[11px] text-slate-500 truncate">
                                    {act.actor_email}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-3.5">
                              <span
                                className={`inline-flex items-center gap-1.5 font-mono text-[11px] font-bold px-2.5 py-1 rounded-full border ${
                                  act.status === 'success'
                                    ? 'bg-emerald-50 dark:bg-emerald-950/50 border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300'
                                    : act.status === 'warning'
                                      ? 'bg-amber-50 dark:bg-yellow-400/20 border-amber-300 dark:border-yellow-500/40 text-amber-950 dark:text-yellow-300'
                                      : 'bg-[#e0e9f8] dark:bg-blue-950/60 border-[#c5d7f2] dark:border-blue-800 text-[#122652] dark:text-blue-300'
                                }`}
                              >
                                <Icon className="w-3 h-3" />
                                {act.action}
                              </span>
                            </td>
                            <td className="px-5 py-3.5">
                              <p className="text-xs font-bold text-slate-900 dark:text-white">
                                {act.target}
                              </p>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1">
                                {act.details}
                              </p>
                            </td>
                            <td className="px-5 py-3.5 text-right text-xs text-slate-500 whitespace-nowrap">
                              {new Date(act.created_at).toLocaleString()}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* ==========================================
              TAB 9: ACCOUNT SETTINGS
              ========================================== */}
          {activeTab === 'settings' && <AccountSettingsPanel />}
        </>
      )}

      {/* ==========================================
          MODAL 1: ADD NEW USER
          ========================================== */}
      {userModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-yellow-400">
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
              <div className="flex items-center gap-2 text-xs font-medium bg-yellow-50 dark:bg-yellow-400/15 border border-yellow-400 text-slate-900 dark:text-yellow-200 px-3.5 py-2.5 rounded-xl">
                <AlertCircle className="w-4 h-4 shrink-0 text-yellow-600 dark:text-yellow-400" />
                <span>{userModalError}</span>
              </div>
            )}

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  minLength={2}
                  value={userForm.full_name}
                  onChange={(e) => setUserForm({ ...userForm, full_name: e.target.value })}
                  placeholder="e.g. Selamawit Tadesse"
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={userForm.email}
                    onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                    placeholder="user@abeducation.com"
                    className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Account Role *
                  </label>
                  <select
                    value={userForm.role}
                    onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="student">Student</option>
                    <option value="instructor">Instructor</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Password (Strong Policy) *
                </label>
                <div className="relative">
                  <input
                    type={showUserPassword ? 'text' : 'password'}
                    required
                    value={userForm.password}
                    onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
                    placeholder="Create a strong password..."
                    className="w-full pl-3.5 pr-10 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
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

                <div className="mt-2.5 grid grid-cols-1 sm:grid-cols-2 gap-1.5 bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 rounded-xl p-3">
                  {passwordChecks.map((rule) => (
                    <div
                      key={rule.label}
                      className={`flex items-center gap-1.5 text-[11px] font-medium ${
                        rule.passed
                          ? 'text-blue-700 dark:text-yellow-400 font-semibold'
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
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Short Bio (Optional)
                </label>
                <textarea
                  rows={2}
                  value={userForm.bio}
                  onChange={(e) => setUserForm({ ...userForm, bio: e.target.value })}
                  placeholder="Instructor specialty or student note..."
                  className="w-full px-3.5 py-2 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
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
                  className="inline-flex items-center gap-2 bg-[#1e40af] hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition cursor-pointer"
                >
                  <UserPlus className="w-4 h-4 text-yellow-400" />
                  {creatingUser ? 'Creating...' : 'Create User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ==========================================
          MODAL 2: CREATE NEW COURSE
          ========================================== */}
      {courseModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-yellow-400">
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
              <div className="flex items-center gap-2 text-xs font-medium bg-yellow-50 dark:bg-yellow-400/15 border border-yellow-400 text-slate-900 dark:text-yellow-200 px-3.5 py-2.5 rounded-xl">
                <AlertCircle className="w-4 h-4 shrink-0 text-yellow-600 dark:text-yellow-400" />
                <span>{courseModalError}</span>
              </div>
            )}

            <form onSubmit={handleCreateCourse} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Course Title *
                </label>
                <input
                  type="text"
                  required
                  minLength={3}
                  value={courseForm.title}
                  onChange={(e) => setCourseForm({ ...courseForm, title: e.target.value })}
                  placeholder="e.g. Modern Node.js & REST APIs"
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Category *
                  </label>
                  <select
                    required
                    value={courseForm.category_id}
                    onChange={(e) => setCourseForm({ ...courseForm, category_id: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Assign Instructor *
                  </label>
                  <select
                    value={courseForm.instructor_id}
                    onChange={(e) =>
                      setCourseForm({ ...courseForm, instructor_id: e.target.value })
                    }
                    className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Difficulty
                  </label>
                  <select
                    value={courseForm.difficulty}
                    onChange={(e) => setCourseForm({ ...courseForm, difficulty: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Status
                  </label>
                  <select
                    value={courseForm.status}
                    onChange={(e) => setCourseForm({ ...courseForm, status: e.target.value })}
                    className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                    Duration
                  </label>
                  <input
                    type="text"
                    value={courseForm.estimated_duration}
                    onChange={(e) =>
                      setCourseForm({ ...courseForm, estimated_duration: e.target.value })
                    }
                    placeholder="e.g. 6 Weeks"
                    className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Course Description * (min 10 chars)
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={courseForm.description}
                  onChange={(e) => setCourseForm({ ...courseForm, description: e.target.value })}
                  placeholder="Describe what learners will build and master in this course..."
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
                  Learning Objectives (Optional)
                </label>
                <textarea
                  rows={2}
                  value={courseForm.objectives}
                  onChange={(e) => setCourseForm({ ...courseForm, objectives: e.target.value })}
                  placeholder="• Understand core concepts&#10;• Build interactive projects"
                  className="w-full px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-200 mb-1">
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
                    className="flex-1 px-3.5 py-2.5 border border-slate-200 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                  <div className="mt-2.5 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 aspect-video max-w-xs bg-slate-950">
                    <img
                      src={courseForm.thumbnail_url}
                      alt="Course banner preview"
                      className="w-full h-full object-cover object-center"
                    />
                  </div>
                )}
              </div>

              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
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
                  className="inline-flex items-center gap-2 bg-[#1e40af] hover:bg-blue-700 disabled:opacity-60 text-white font-bold text-sm px-5 py-2.5 rounded-xl transition cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-yellow-400" />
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
      )}

      {/* Admin AI Platform Analyst Drawer */}
      <AiAssistantDrawer
        isOpen={aiOpen}
        onClose={() => setAiOpen(false)}
        title="Admin AI Platform Analyst"
        subtitle="Executive KPI audit, moderation & operations co-pilot"
        badgeText="Admin AI"
        endpoint="/ai/tutor"
        contextPayload={{
          mode: 'admin',
          courseTitle: 'AB Education Admin Control Center',
          lessonTitle: 'Live Platform Operations & Moderation',
          lessonContent: adminAiSnapshot,
        }}
        quickPrompts={[
          'Summarize platform health & KPIs',
          'Review open moderation reports',
          'Which courses need attention?',
          'Draft a platform update announcement',
        ]}
        welcomeMessage={`Welcome, ${user?.full_name || 'Administrator'}! I have live visibility into AB Education's users, courses, enrollment completion rates, and moderation queue. Ask me for an executive summary, report triage, or operational recommendations.`}
      />
    </DashboardLayout>
  );
}