import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Code2,
  Terminal,
  ClipboardList,
  Award,
  ArrowRight,
  BookOpen,
  Users,
  Clock,
  CheckCircle2,
  ShieldCheck,
  LayoutDashboard,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const PLATFORM_FEATURES = [
  {
    title: 'Live Browser Code Sandbox',
    description:
      'Write HTML, CSS, and JavaScript side by side with an instant sandboxed preview and live console.',
    icon: Code2,
    color:
      'text-white bg-linear-to-br from-blue-600 to-cyan-500 shadow-sm shadow-blue-500/20',
  },
  {
    title: 'Auto-Graded Exercises',
    description:
      'Practice real coding challenges with instant rule verification, syntax error detection, and guided hints.',
    icon: Terminal,
    color:
      'text-white bg-linear-to-br from-indigo-600 to-blue-500 shadow-sm shadow-indigo-500/20',
  },
  {
    title: 'Timed Quizzes & Exams',
    description:
      'Test your mastery with multiple-choice, true/false, and short-answer exams with immediate score review.',
    icon: ClipboardList,
    color:
      'text-white bg-linear-to-br from-cyan-600 to-blue-600 shadow-sm shadow-cyan-500/20',
  },
  {
    title: 'QR-Verified Certificates',
    description:
      'Earn downloadable PDF certificates with unique verification IDs and scannable QR codes.',
    icon: Award,
    color:
      'text-white bg-linear-to-br from-amber-500 to-orange-500 shadow-sm shadow-amber-500/20',
  },
];

const LEARNING_STEPS = [
  {
    step: '01',
    title: 'Enroll & Study Lessons',
    description:
      'Browse structured modules across web, mobile, Python, Git, SQL, Node.js, and AI tracks with deep hands-on lesson notes.',
  },
  {
    step: '02',
    title: 'Code, Run & Pass Exams',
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

  const filteredCourses = courses.filter((course) => {
    return (
      selectedCategory === 'all' || String(course.category_id) === String(selectedCategory)
    );
  });

  const featuredCourses = filteredCourses.slice(0, 9);
  const totalCourseCount = courses.length > 0 ? courses.length : 9;

  return (
    <div className="space-y-16">
      {/* ==========================================
          HERO SECTION (Minimal, Open, Glassy Semi-Transparent Typography)
          ========================================== */}
      <section className="relative overflow-hidden border-b border-blue-900/30 dark:border-slate-800 bg-slate-950">
        {/* Layer 1: Full-Clarity Animated Background Banner Image */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <img
            src="/hero-banner.jpg"
            alt=""
            className="w-full h-full object-cover object-center opacity-95 dark:opacity-85 animate-hero-banner select-none"
          />
        </div>

        {/* Layer 2: Soft Bottom-Weighted Brand Tint (Keeps Student Crystal Clear) */}
        <div
          className="pointer-events-none absolute inset-0 bg-linear-to-r from-slate-950/35 via-blue-950/20 to-blue-950/25 dark:from-slate-950/55 dark:via-blue-950/30 dark:to-slate-950/40"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-slate-950/75 via-slate-950/15 to-transparent"
          aria-hidden="true"
        />

        {/* Layer 3: Minimal Foreground Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10 sm:pt-16 sm:pb-12 lg:min-h-[450px] grid lg:grid-cols-12 gap-8 lg:gap-10 items-end">
          {/* Left Hero Copy: Box-Free, Glassy Semi-Transparent Title & Concise Lower Tagline */}
          <div className="lg:col-span-7 pt-14 sm:pt-24 lg:pt-36 space-y-3 animate-hero-enter">
            <h1 className="text-3xl sm:text-5xl lg:text-[3.4rem] font-black tracking-tight leading-[1.06] text-white/70 drop-shadow-[0_2px_12px_rgba(2,6,23,0.7)]">
              Learn to Code by{' '}
              <span className="bg-linear-to-r from-cyan-200/80 via-sky-200/80 to-amber-300/85 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(2,6,23,0.65)]">
                Building
              </span>
            </h1>

            <p className="max-w-lg text-xs sm:text-sm lg:text-base text-white/80 leading-relaxed font-medium drop-shadow-[0_2px_8px_rgba(2,6,23,0.85)]">
              Master coding through structured lessons, a live code sandbox, auto-graded
              exercises, timed exams, and QR-verified certificates.
            </p>
          </div>

          {/* Right Hero Interactive Visual Preview + Compact Dashboard Button Underneath */}
          <div className="lg:col-span-5 space-y-3 animate-hero-enter-delay">
            <div className="p-0.5 rounded-2xl bg-linear-to-br from-blue-500 via-cyan-400 to-amber-400 shadow-2xl shadow-blue-950/40 interactive-card">
              <div className="bg-slate-950/90 backdrop-blur-md text-slate-100 rounded-[14px] overflow-hidden">
                <div className="bg-slate-900/90 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
                    <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                    <span className="ml-2 text-xs font-mono text-slate-400">
                      sandbox — index.html
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300">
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

                <div className="bg-slate-900/95 border-t border-slate-800 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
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

            {/* Compact Dashboard / Free Account Button Below Live Preview */}
            <div className="flex justify-end">
              <Link
                to={getDashboardPath()}
                className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-full bg-slate-950/60 hover:bg-blue-600 backdrop-blur-xs text-cyan-200 hover:text-white border border-cyan-300/45 hover:border-amber-300 shadow-md hover:-translate-y-0.5 transition-all duration-200"
              >
                <LayoutDashboard className="w-3.5 h-3.5 text-amber-300" />
                <span>{user ? 'Go to My Dashboard' : 'Create Free Account'}</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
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
                className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-3 interactive-card"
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
          BROWSE BY CATEGORY & FEATURED COURSES (ALL 9 COURSES)
          ========================================== */}
      <section
        id="featured-courses"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 scroll-mt-32"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wide text-blue-600 dark:text-cyan-400">
              Start Learning Today
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Featured Courses
            </h2>
          </div>
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-blue-600 dark:text-cyan-400 hover:underline self-start sm:self-auto"
          >
            View All {totalCourseCount} Courses
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Category Filter Pills */}
        {categories.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-blue-600 text-white shadow-sm'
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
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-sm'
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
              Try switching back to all topics to explore available courses.
            </p>
            {selectedCategory !== 'all' && (
              <button
                type="button"
                onClick={() => setSelectedCategory('all')}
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
                className="group bg-white border border-blue-200/70 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden flex flex-col interactive-card"
              >
                {/* Brand Top Accent Strip */}
                <div className="h-1 w-full bg-linear-to-r from-blue-600 via-cyan-500 to-amber-400" />

                {/* Full 16:9 Uncropped Interactive Banner Image above Description */}
                <div className="aspect-video w-full bg-slate-950 overflow-hidden relative border-b border-slate-200 dark:border-slate-800">
                  {course.thumbnail_url ? (
                    <img
                      src={course.thumbnail_url}
                      alt={course.title}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                    />
                  ) : (
                    <div className="w-full h-full bg-linear-to-br from-blue-600 via-indigo-600 to-cyan-500 p-6 flex flex-col justify-between text-white">
                      <span className="text-[11px] font-bold uppercase tracking-wider bg-white/20 backdrop-blur-xs px-2.5 py-1 rounded-full self-start">
                        {course.category_name}
                      </span>
                      <Code2 className="w-10 h-10 text-amber-300/90" />
                    </div>
                  )}
                </div>

                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase text-blue-600 dark:text-cyan-400">
                        {course.category_name}
                      </span>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300">
                        {course.difficulty}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>
                  </div>

                  <div className="border-t border-slate-100 pt-4 flex items-center justify-between gap-2 text-xs text-slate-500">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1 font-medium">
                        <BookOpen className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" />
                        {course.lesson_count || 0}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Users className="w-3.5 h-3.5 text-amber-500" />
                        {course.student_count || 0}
                      </span>
                      {course.estimated_duration && (
                        <span className="inline-flex items-center gap-1 font-medium">
                          <Clock className="w-3.5 h-3.5" />
                          {course.estimated_duration}
                        </span>
                      )}
                    </div>

                    {/* Prominent Elevated Start Button */}
                    <span className="inline-flex items-center gap-1.5 bg-blue-600 group-hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-md shadow-blue-600/25 group-hover:shadow-lg group-hover:scale-105 transition-all duration-300 shrink-0">
                      Start
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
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
          <span className="text-xs font-bold uppercase tracking-wide text-blue-600 dark:text-cyan-400">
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
              className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-3 interactive-card"
            >
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-linear-to-br from-blue-600 via-indigo-600 to-cyan-500 text-white font-mono text-sm font-bold shadow-xs">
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
        <div className="relative overflow-hidden bg-linear-to-r from-blue-700 via-indigo-700 to-cyan-600 rounded-3xl p-8 sm:p-12 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-lg shadow-blue-900/15 interactive-panel">
          <div className="pointer-events-none absolute -right-12 -bottom-12 w-56 h-56 rounded-full bg-amber-400/20 blur-2xl" />
          <div className="relative space-y-2 max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Ready to Start Building Real Projects?
            </h2>
            <p className="text-sm sm:text-base text-blue-100">
              Create your free AB Education account, practice in the live editor, and verify your
              skills with scannable QR certificates.
            </p>
          </div>
          <div className="relative flex flex-wrap items-center gap-3 shrink-0">
            <Link
              to={getDashboardPath()}
              className="inline-flex items-center gap-2 bg-white text-blue-700 hover:bg-amber-50 hover:-translate-y-0.5 font-bold text-sm px-6 py-3 rounded-xl shadow-sm transition-all duration-200"
            >
              {user ? 'Open Dashboard' : 'Get Started Free'}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/verify"
              className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 hover:-translate-y-0.5 border border-white/30 text-white font-semibold text-sm px-5 py-3 rounded-xl transition-all duration-200"
            >
              <ShieldCheck className="w-4 h-4 text-amber-300" />
              Verify a Certificate
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}