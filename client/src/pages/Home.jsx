import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Code2,
  Terminal,
  ClipboardList,
  Award,
  ArrowRight,
  BookOpen,
  Users,
  Clock,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  X,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const PLATFORM_FEATURES = [
  {
    title: 'Monaco Live Sandbox',
    description:
      'Write HTML, CSS, and JavaScript side by side with an instant sandboxed preview and live console.',
    icon: Code2,
    color: 'text-blue-600 bg-blue-50 dark:bg-blue-950/60 dark:text-blue-400',
  },
  {
    title: 'Auto-Graded Exercises',
    description:
      'Practice real coding challenges with instant rule verification, syntax error detection, and guided hints.',
    icon: Terminal,
    color: 'text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400',
  },
  {
    title: 'Timed Quizzes & Grading',
    description:
      'Test your mastery with multiple-choice, true/false, and short-answer exams with immediate score review.',
    icon: ClipboardList,
    color: 'text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 dark:text-indigo-400',
  },
  {
    title: 'QR-Verified Certificates',
    description:
      'Earn downloadable PDF certificates with unique verification IDs and scannable QR codes.',
    icon: Award,
    color: 'text-amber-600 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-400',
  },
];

const LEARNING_STEPS = [
  {
    step: '01',
    title: 'Enroll & Study Lessons',
    description:
      'Browse structured modules, read focused explanations, and explore downloadable MDN reference guides.',
  },
  {
    step: '02',
    title: 'Code, Run & Pass Quizzes',
    description:
      'Experiment directly in the browser sandbox, pass automated coding checks, and complete timed assessments.',
  },
  {
    step: '03',
    title: 'Claim Your QR Certificate',
    description:
      'Once all course requirements are met, generate your printable certificate and share your verification link.',
  },
];

export default function Home() {
  const { user } = useAuth();

  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  useEffect(() => {
    let isMounted = true;

    const loadHomeData = async () => {
      try {
        const [coursesRes, catRes] = await Promise.all([
          api.get('/courses'),
          api.get('/categories'),
        ]);
        if (!isMounted) return;
        setCourses(coursesRes.data.courses || []);
        setCategories(catRes.data.categories || []);
      } catch {
        if (isMounted) {
          setCourses([]);
          setCategories([]);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadHomeData();

    return () => {
      isMounted = false;
    };
  }, []);

  const getDashboardPath = () => {
    if (!user) return '/register';
    if (user.role === 'admin') return '/dashboard/admin';
    if (user.role === 'instructor') return '/dashboard/instructor';
    return '/dashboard/student';
  };

  const handleHeroSearch = (e) => {
    e.preventDefault();
    const target = document.getElementById('featured-courses');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const filteredCourses = courses.filter((course) => {
    const matchesCategory =
      selectedCategory === 'all' || String(course.category_id) === String(selectedCategory);
    const query = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !query ||
      course.title?.toLowerCase().includes(query) ||
      course.description?.toLowerCase().includes(query) ||
      course.category_name?.toLowerCase().includes(query);
    return matchesCategory && matchesQuery;
  });

  const featuredCourses = filteredCourses.slice(0, 6);

  return (
    <div className="space-y-16">
      {/* ==========================================
          HERO SECTION
          ========================================== */}
      <section className="relative overflow-hidden border-b border-slate-200 dark:border-slate-800 bg-linear-to-b from-blue-50/70 via-white to-slate-50 dark:from-slate-900 dark:via-slate-950 dark:to-slate-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 grid lg:grid-cols-12 gap-10 items-center">
          {/* Left Hero Copy & Search */}
          <div className="lg:col-span-7 space-y-6">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 text-xs font-bold uppercase tracking-wide">
              <Sparkles className="w-3.5 h-3.5" />
              Interactive Full-Stack Coding Platform
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.1]">
              Learn to Code by{' '}
              <span className="text-blue-600 dark:text-blue-400">Building</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-xl leading-relaxed">
              Study structured tutorials, run HTML, CSS, and JavaScript inside a live browser
              sandbox, pass auto-graded exercises and quizzes, and earn QR-verified certificates.
            </p>

            {/* Course Discovery Search Bar */}
            <form onSubmit={handleHeroSearch} className="flex flex-col sm:flex-row gap-2.5 max-w-xl">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search courses (e.g. HTML, CSS, JavaScript)..."
                  className="w-full pl-10 pr-9 py-3 border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 rounded-xl text-sm shadow-xs focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-6 py-3 rounded-xl shadow-sm transition cursor-pointer shrink-0"
              >
                Find Courses
              </button>
            </form>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-500 text-white font-semibold text-sm px-5 py-3 rounded-xl shadow-sm transition"
              >
                Explore Full Catalog
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to={getDashboardPath()}
                className="inline-flex items-center gap-2 bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 font-semibold text-sm px-5 py-3 rounded-xl transition"
              >
                {user ? 'Go to My Dashboard' : 'Create Free Account'}
              </Link>
            </div>
          </div>

          {/* Right Hero Interactive Visual Preview */}
          <div className="lg:col-span-5">
            <div className="bg-slate-900 text-slate-100 rounded-2xl border border-slate-800 shadow-xl overflow-hidden">
              <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  <span className="ml-2 text-xs font-mono text-slate-400">
                    sandbox — index.html
                  </span>
                </div>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                  Live Preview
                </span>
              </div>

              <pre className="p-5 text-xs sm:text-sm font-mono leading-relaxed overflow-x-auto text-slate-200">
                <code>
                  <span className="text-sky-400">&lt;h1</span>{' '}
                  <span className="text-amber-300">class</span>=
                  <span className="text-emerald-300">&quot;title&quot;</span>
                  <span className="text-sky-400">&gt;</span>
                  {'\n  '}Welcome to AB Education
                  {'\n'}
                  <span className="text-sky-400">&lt;/h1&gt;</span>
                  {'\n\n'}
                  <span className="text-sky-400">&lt;script&gt;</span>
                  {'\n  '}console.<span className="text-amber-300">log</span>(
                  <span className="text-emerald-300">&quot;Ready to build!&quot;</span>);
                  {'\n'}
                  <span className="text-sky-400">&lt;/script&gt;</span>
                </code>
              </pre>

              <div className="bg-slate-950/90 border-t border-slate-800 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 text-emerald-400 font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  3 / 3 Auto-Checks Passed
                </span>
                <span className="inline-flex items-center gap-1.5 text-amber-300 font-medium">
                  <ShieldCheck className="w-4 h-4" />
                  QR Certificate Ready
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==========================================
          PLATFORM HIGHLIGHTS
          ========================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {PLATFORM_FEATURES.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-3"
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center ${feat.color}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-slate-900">{feat.title}</h2>
                <p className="text-xs text-slate-600 leading-relaxed">{feat.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ==========================================
          BROWSE BY CATEGORY & FEATURED COURSES
          ========================================== */}
      <section
        id="featured-courses"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 scroll-mt-20"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wide text-blue-600 dark:text-blue-400">
              Start Learning Today
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Featured Courses
            </h2>
          </div>
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline self-start sm:self-auto"
          >
            View All Courses
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Category Filter Pills */}
        {categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              All Topics
            </button>
            {categories.map((cat) => {
              const isSelected = String(selectedCategory) === String(cat.id);
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(String(cat.id))}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>
        )}

        {/* Courses Grid */}
        {loading ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-sm text-slate-500">
            Loading featured courses...
          </div>
        ) : featuredCourses.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
            <BookOpen className="w-10 h-10 text-slate-400 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">No matching courses found</h3>
            <p className="text-sm text-slate-600">
              Try a different keyword or switch back to all topics.
            </p>
            {(searchQuery || selectedCategory !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('all');
                }}
                className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition cursor-pointer"
              >
                Reset Filters
              </button>
            )}
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredCourses.map((course) => (
              <Link
                key={course.id}
                to={`/courses/${course.id}`}
                className="group bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md hover:border-blue-300 dark:hover:border-blue-700 transition overflow-hidden flex flex-col"
              >
                {course.thumbnail_url ? (
                  <img
                    src={course.thumbnail_url}
                    alt={course.title}
                    className="w-full h-44 object-cover border-b border-slate-200"
                  />
                ) : (
                  <div className="w-full h-44 bg-linear-to-br from-blue-600 to-indigo-700 p-6 flex flex-col justify-between text-white">
                    <span className="text-[11px] font-bold uppercase tracking-wider bg-white/15 px-2.5 py-1 rounded-full self-start">
                      {course.category_name}
                    </span>
                    <Code2 className="w-10 h-10 opacity-80" />
                  </div>
                )}

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase text-blue-600 dark:text-blue-400">
                        {course.category_name}
                      </span>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300">
                        {course.difficulty}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>
                  </div>

                  <div className="border-t border-slate-100 pt-3.5 flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-blue-600" />
                        {course.student_count || 0}
                      </span>
                      {course.estimated_duration && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {course.estimated_duration}
                        </span>
                      )}
                    </div>
                    <span className="font-semibold text-blue-600 dark:text-blue-400 group-hover:translate-x-0.5 transition">
                      Start →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* ==========================================
          HOW IT WORKS (3 STEPS)
          ========================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wide text-blue-600 dark:text-blue-400">
            Simple Workflow
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            From First Line of Code to Verified Certificate
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {LEARNING_STEPS.map((item) => (
            <div
              key={item.step}
              className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-3"
            >
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-blue-600 text-white font-mono text-sm font-bold">
                {item.step}
              </span>
              <h3 className="text-lg font-bold text-slate-900">{item.title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ==========================================
          BOTTOM CALL TO ACTION BANNER
          ========================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-linear-to-r from-blue-600 to-indigo-700 rounded-3xl p-8 sm:p-12 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-md">
          <div className="space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready to Start Building Real Projects?
            </h2>
            <p className="text-sm sm:text-base text-blue-100">
              Create your free AB Education account, practice in the live editor, and verify your
              skills with scannable QR certificates.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to={getDashboardPath()}
              className="inline-flex items-center gap-2 bg-white text-blue-700 hover:bg-blue-50 font-bold text-sm px-6 py-3 rounded-xl shadow-sm transition"
            >
              {user ? 'Open Dashboard' : 'Get Started Free'}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/verify"
              className="inline-flex items-center gap-2 bg-blue-500/30 hover:bg-blue-500/40 border border-white/30 text-white font-semibold text-sm px-5 py-3 rounded-xl transition"
            >
              <ShieldCheck className="w-4 h-4" />
              Verify a Certificate
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}