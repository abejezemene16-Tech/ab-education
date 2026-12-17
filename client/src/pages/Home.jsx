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
  Filter,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';

const HERO_BANNERS = [
  '/hero-banner.jpg',
  '/hero-banner2.jpeg',
  '/hero-banner3.jpeg',
  '/hero-banner4.jpeg',
];

const PLATFORM_FEATURES = [
  {
    title: 'Live Browser Code Sandbox',
    description:
      'Write HTML, CSS, and JavaScript side by side with an instant sandboxed preview and live console.',
    icon: Code2,
    iconBox: 'bg-[#e0e9f8] dark:bg-blue-950 text-[#122652] dark:text-yellow-400',
  },
  {
    title: 'Auto-Graded Exercises',
    description:
      'Practice real coding challenges with instant rule verification, syntax error detection, and guided hints.',
    icon: Terminal,
    iconBox: 'bg-amber-100 dark:bg-yellow-400/20 text-amber-900 dark:text-yellow-300',
  },
  {
    title: 'Timed Quizzes & Exams',
    description:
      'Test your mastery with multiple-choice, true/false, and short-answer exams with immediate score review.',
    icon: ClipboardList,
    iconBox: 'bg-[#e0e9f8] dark:bg-blue-950 text-[#122652] dark:text-yellow-400',
  },
  {
    title: 'QR-Verified Certificates',
    description:
      'Earn downloadable PDF certificates with unique verification IDs and scannable QR codes.',
    icon: Award,
    iconBox: 'bg-amber-100 dark:bg-yellow-400/20 text-amber-900 dark:text-yellow-300',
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
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [activeBannerIdx, setActiveBannerIdx] = useState(0);

  // Rotate 4 hero banner images smoothly every 6 seconds
  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveBannerIdx((prev) => (prev + 1) % HERO_BANNERS.length);
    }, 6000);

    return () => window.clearInterval(interval);
  }, []);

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
    const matchesCat =
      selectedCategory === 'all' || String(course.category_id) === String(selectedCategory);
    const matchesDiff =
      selectedDifficulty === 'all' || course.difficulty === selectedDifficulty;
    return matchesCat && matchesDiff;
  });

  const featuredCourses = filteredCourses.slice(0, 9);
  const totalCourseCount = courses.length > 0 ? courses.length : 9;
  const hasActiveFilter = selectedCategory !== 'all' || selectedDifficulty !== 'all';

  return (
    <div className="space-y-16">
      {/* ==========================================
          HERO SECTION
          ========================================== */}
      <section className="relative overflow-hidden border-b-4 border-yellow-400 bg-blue-700 dark:bg-slate-950">
        <div
          className="hidden md:block pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden="true"
        >
          {HERO_BANNERS.map((src, idx) => {
            const isActive = idx === activeBannerIdx;
            return (
              <img
                key={src}
                src={src}
                alt=""
                className={`absolute inset-0 w-full h-full object-cover object-center select-none transition-opacity duration-1000 ease-in-out ${
                  isActive ? 'opacity-100 dark:opacity-95 animate-hero-banner' : 'opacity-0'
                }`}
              />
            );
          })}
        </div>

        <div
          className="hidden md:block pointer-events-none absolute inset-0 bg-slate-950/25 dark:bg-slate-950/40"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:pt-16 md:pb-12 lg:min-h-110 grid lg:grid-cols-12 gap-8 lg:gap-10 items-end">
          {/* Left Hero Copy */}
          <div className="lg:col-span-7 md:pt-16 lg:pt-28 space-y-4 animate-hero-enter">
            <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-yellow-400 text-slate-950 shadow-xs">
              Interactive Coding Academy
            </span>

            <h1 className="text-3xl sm:text-5xl lg:text-[3.4rem] font-black tracking-tight leading-[1.08] text-white drop-shadow-[0_2px_10px_rgba(2,6,23,0.85)]">
              Learn to Code by <span className="text-yellow-400">Building</span>
            </h1>

            <p className="max-w-lg text-sm sm:text-base text-white leading-relaxed font-semibold drop-shadow-[0_2px_8px_rgba(2,6,23,0.9)]">
              Master coding through structured lessons, a live code sandbox, auto-graded exercises,
              timed exams, and QR-verified certificates.
            </p>

            {/* Slide Indicators */}
            <div className="hidden md:flex items-center gap-2 pt-1">
              {HERO_BANNERS.map((src, idx) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setActiveBannerIdx(idx)}
                  aria-label={`Show hero slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    idx === activeBannerIdx
                      ? 'w-7 bg-yellow-400 shadow-xs'
                      : 'w-2 bg-white/60 hover:bg-white'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Right Hero Interactive Visual Preview */}
          <div className="lg:col-span-5 space-y-3 animate-hero-enter-delay">
            <div className="rounded-2xl border-2 border-yellow-400 bg-slate-950 text-slate-100 shadow-xl overflow-hidden interactive-card">
              <div className="bg-slate-900 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-white/40" />
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-400" />
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                  <span className="ml-2 text-xs font-mono text-slate-300">
                    sandbox — index.html
                  </span>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/15 text-yellow-300 border border-white/15">
                  Live Preview
                </span>
              </div>

              <pre className="p-5 text-xs sm:text-sm font-mono leading-relaxed overflow-x-auto text-white">
                <code>
                  <span className="text-blue-400">&lt;h1</span>{' '}
                  <span className="text-yellow-300">class</span>=
                  <span className="text-white">&quot;title&quot;</span>
                  <span className="text-blue-400">&gt;</span>
                  {'\n  '}Welcome to AB Education
                  {'\n'}
                  <span className="text-blue-400">&lt;/h1&gt;</span>
                  {'\n\n'}
                  <span className="text-blue-400">&lt;script&gt;</span>
                  {'\n  '}console.<span className="text-yellow-300">log</span>(
                  <span className="text-white">&quot;Ready to build!&quot;</span>);
                  {'\n'}
                  <span className="text-blue-400">&lt;/script&gt;</span>
                </code>
              </pre>

              <div className="bg-slate-900 border-t border-slate-800 px-5 py-3.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="inline-flex items-center gap-1.5 text-white font-semibold">
                  <CheckCircle2 className="w-4 h-4 text-yellow-400" />
                  3 / 3 Auto-Checks Passed
                </span>
                <span className="inline-flex items-center gap-1.5 text-yellow-400 font-semibold">
                  <ShieldCheck className="w-4 h-4" />
                  QR Certificate Ready
                </span>
              </div>
            </div>

            <div className="flex justify-end">
              <Link
                to={getDashboardPath()}
                className="inline-flex items-center gap-1.5 text-xs font-bold px-4 py-2 rounded-xl bg-yellow-400 hover:bg-yellow-300 text-slate-950 shadow-sm hover:-translate-y-0.5 transition-all duration-200"
              >
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>{user ? 'Go to My Dashboard' : 'Create Free Account'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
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
                className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-3 dash-float-card"
              >
                <div
                  className={`w-11 h-11 rounded-xl flex items-center justify-center ${feat.iconBox}`}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">{feat.title}</h2>
                <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  {feat.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ==========================================
          FEATURED COURSES WITH CLEAN SINGLE-ROW DROPDOWN FILTERS
          ========================================== */}
      <section
        id="featured-courses"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 scroll-mt-32"
      >
        {/* Clean Single-Row Heading + Compact Dropdown Filters + View All Link */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wide text-blue-700 dark:text-yellow-400">
              Start Learning Today
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              Featured Courses
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Compact Topic Dropdown */}
            <div className="relative">
              <Filter className="w-3.5 h-3.5 text-slate-500 dark:text-yellow-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                aria-label="Filter courses by topic"
                className="pl-8 pr-7 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
              >
                <option value="all">All Topics ({totalCourseCount})</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Compact Difficulty Dropdown */}
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              aria-label="Filter courses by difficulty"
              className="px-3.5 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
            >
              <option value="all">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>

            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedDifficulty('all');
                }}
                className="text-xs font-semibold px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 transition cursor-pointer"
              >
                Reset
              </button>
            )}

            <Link
              to="/courses"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#122652] dark:text-yellow-400 hover:text-blue-700 dark:hover:text-yellow-300 px-3 py-2 rounded-xl hover:bg-[#e0e9f8]/70 dark:hover:bg-slate-800 transition"
            >
              View All {totalCourseCount}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>

        {/* Courses Grid */}
        {loading ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-12 text-center text-sm text-slate-500">
            Loading featured courses...
          </div>
        ) : featuredCourses.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-12 text-center space-y-3">
            <BookOpen className="w-10 h-10 text-blue-600 dark:text-yellow-400 mx-auto" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">
              No matching courses found
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              Try switching back to all topics or levels to explore available courses.
            </p>
            {hasActiveFilter && (
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('all');
                  setSelectedDifficulty('all');
                }}
                className="inline-flex items-center gap-1.5 bg-[#e0e9f8] hover:bg-[#d2e0f6] text-[#122652] border border-[#b8cdf0] text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer"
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
                className="group bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden flex flex-col dash-float-card"
              >
                {/* Full 16:9 Uncropped Course Banner */}
                <div className="aspect-video w-full bg-slate-950 overflow-hidden relative border-b border-slate-200/80 dark:border-slate-800">
                  {course.thumbnail_url ? (
                    <img
                      src={course.thumbnail_url}
                      alt={course.title}
                      className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#122652] p-6 flex flex-col justify-between text-white">
                      <span className="text-[11px] font-bold uppercase tracking-wider bg-yellow-400 text-slate-950 px-2.5 py-1 rounded-full self-start">
                        {course.category_name}
                      </span>
                      <Code2 className="w-10 h-10 text-yellow-400" />
                    </div>
                  )}
                </div>

                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase text-blue-700 dark:text-yellow-400">
                        {course.category_name}
                      </span>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {course.difficulty}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-700 dark:group-hover:text-yellow-400 transition line-clamp-2">
                      {course.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2 leading-relaxed">
                      {course.description}
                    </p>
                  </div>

                  <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex items-center justify-between gap-2 text-xs text-slate-500">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1 font-medium">
                        <BookOpen className="w-3.5 h-3.5 text-blue-600 dark:text-yellow-400" />
                        {course.lesson_count || 0}
                      </span>
                      <span className="inline-flex items-center gap-1 font-medium">
                        <Users className="w-3.5 h-3.5 text-yellow-500" />
                        {course.student_count || 0}
                      </span>
                      {course.estimated_duration && (
                        <span className="inline-flex items-center gap-1 font-medium">
                          <Clock className="w-3.5 h-3.5" />
                          {course.estimated_duration}
                        </span>
                      )}
                    </div>

                    {/* Refined Soft Brand Start Button (Deepens smoothly on card hover) */}
                    <span className="inline-flex items-center gap-1.5 bg-[#e0e9f8] dark:bg-slate-800 group-hover:bg-[#1e40af] dark:group-hover:bg-blue-600 text-[#122652] dark:text-yellow-300 group-hover:text-white border border-[#c5d7f2] dark:border-slate-700 group-hover:border-transparent text-xs font-bold px-3.5 py-1.5 rounded-xl transition-colors shrink-0">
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
          <span className="text-xs font-bold uppercase tracking-wide text-blue-700 dark:text-yellow-400">
            Simple Workflow
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
            From First Line of Code to Verified Certificate
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {LEARNING_STEPS.map((item) => (
            <div
              key={item.step}
              className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-3 dash-float-card"
            >
              <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#e0e9f8] dark:bg-blue-950 text-[#122652] dark:text-yellow-400 font-mono text-sm font-bold border border-[#c5d7f2] dark:border-blue-800">
                {item.step}
              </span>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">{item.title}</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {item.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* ==========================================
          BOTTOM CALL TO ACTION BANNER
          ========================================== */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-[#122652] dark:bg-slate-900 border-t-4 border-yellow-400 rounded-3xl p-8 sm:p-12 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-sm dash-float-panel">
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
              className="inline-flex items-center gap-2 bg-yellow-400 text-slate-950 hover:bg-yellow-300 font-bold text-sm px-6 py-3 rounded-xl transition"
            >
              {user ? 'Open Dashboard' : 'Get Started Free'}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/verify"
              className="inline-flex items-center gap-2 bg-white hover:bg-blue-50 text-[#122652] font-bold text-sm px-5 py-3 rounded-xl transition"
            >
              <ShieldCheck className="w-4 h-4 text-blue-700" />
              Verify a Certificate
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}