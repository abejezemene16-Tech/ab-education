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

const HERO_TRACKS = [
  'HTML & CSS',
  'JavaScript',
  'React',
  'Python',
  'Mobile App',
  'AI & ML',
  'Git & GitHub',
  'Database & SQL',
  'Node.js & Backend',
];

const TRACK_KEYWORD_MAP = {
  'AI & ML': 'AI',
  'Mobile App': 'Mobile',
  'Git & GitHub': 'Git',
  'Database & SQL': 'Database',
  'Node.js & Backend': 'Node.js',
};

const PLATFORM_FEATURES = [
  {
    title: 'Monaco Live Sandbox',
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

  const scrollToCourses = () => {
    const target = document.getElementById('featured-courses');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleHeroSearch = (e) => {
    e.preventDefault();
    scrollToCourses();
  };

  const handleTrackQuickSelect = (trackLabel) => {
    const keyword = TRACK_KEYWORD_MAP[trackLabel] || trackLabel;
    setSelectedCategory('all');
    setSearchQuery(keyword);
    scrollToCourses();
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

  const featuredCourses = filteredCourses.slice(0, 9);
  const totalCourseCount = courses.length > 0 ? courses.length : 9;

  return (
    <div className="space-y-16">
      {/* ==========================================
          HERO SECTION (Crystal-Clear Animated Banner + Ultra-Transparent Brand Glass)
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

        {/* Layer 2: Sheer Royal-Blue Brand Gradient Tint (Keeps Student Clear & Text Sharp) */}
        <div
          className="pointer-events-none absolute inset-0 bg-linear-to-r from-slate-950/60 via-blue-950/35 to-blue-950/20 dark:from-slate-950/75 dark:via-blue-950/45 dark:to-slate-950/35"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-slate-950/60 via-transparent to-blue-950/25"
          aria-hidden="true"
        />

        {/* Layer 3: Foreground Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Hero Copy inside Ultra-Transparent Glass Container */}
          <div className="lg:col-span-7 animate-hero-enter">
            <div className="bg-slate-950/20 dark:bg-slate-950/30 backdrop-blur-[2px] border border-white/25 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-blue-950/30 space-y-5 interactive-panel">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-linear-to-r from-blue-600/95 via-indigo-600/95 to-cyan-500/95 text-white text-xs font-bold uppercase tracking-wide shadow-md border border-cyan-300/30">
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                Interactive Full-Stack &amp; AI Coding Platform
              </span>

              <h1 className="text-3xl sm:text-5xl lg:text-[3.35rem] font-black text-white tracking-tight leading-[1.08] drop-shadow-[0_3px_14px_rgba(2,6,23,0.85)]">
                Learn to Code by{' '}
                <span className="bg-linear-to-r from-cyan-300 via-sky-200 to-amber-300 bg-clip-text text-transparent drop-shadow-[0_2px_10px_rgba(2,6,23,0.75)]">
                  Building
                </span>
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-white/95 leading-relaxed font-semibold drop-shadow-[0_2px_10px_rgba(2,6,23,0.9)]">
                Master{' '}
                <span className="text-amber-300 font-extrabold">
                  HTML &amp; CSS, JavaScript, React, Python, Mobile App, AI &amp; ML, Git &amp;
                  GitHub, Database &amp; SQL, and Node.js Backend
                </span>{' '}
                through structured lessons, a live code sandbox, auto-graded exercises, timed
                exams, and QR-verified certificates.
              </p>

              {/* Interactive 9-Course Quick Topic Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-0.5">
                {HERO_TRACKS.map((track) => (
                  <button
                    key={track}
                    type="button"
                    onClick={() => handleTrackQuickSelect(track)}
                    className="text-xs font-bold px-3 py-1.5 rounded-full bg-slate-950/45 hover:bg-blue-600 text-cyan-200 hover:text-white border border-cyan-300/45 hover:border-amber-300 backdrop-blur-xs shadow-sm hover:-translate-y-0.5 transition-all duration-200 cursor-pointer"
                  >
                    {track}
                  </button>
                ))}
              </div>

              {/* Course Discovery Search Bar */}
              <form onSubmit={handleHeroSearch} className="flex flex-col sm:flex-row gap-2.5 pt-1">
                <div className="relative flex-1">
                  <Search className="w-5 h-5 text-blue-600 dark:text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2 z-10 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search HTML, JavaScript, React, Python, Git, SQL, Node.js, AI..."
                    className="w-full pl-11 pr-10 py-3 border-2 border-cyan-400/90 dark:border-cyan-400/80 ring-2 ring-blue-500/20 bg-white/95 dark:bg-slate-900/90 text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 rounded-xl text-sm font-medium shadow-lg shadow-blue-950/20 focus:outline-none focus:border-amber-400 focus:ring-4 focus:ring-cyan-400/35 transition"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute right-3 top-1/2 -translate-y-1/2 z-10 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 hover:-translate-y-0.5 text-white font-bold text-sm px-6 py-3 rounded-xl border-2 border-cyan-300/70 hover:border-amber-300 shadow-lg shadow-blue-950/35 transition-all duration-200 cursor-pointer shrink-0"
                >
                  <Search className="w-4 h-4" />
                  <span>Find Courses</span>
                </button>
              </form>

              {/* Primary CTA Buttons */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-2 bg-linear-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:from-blue-700 hover:via-indigo-700 hover:to-cyan-600 hover:-translate-y-0.5 text-white font-bold text-sm px-6 py-3 rounded-xl shadow-lg shadow-blue-950/35 border border-cyan-300/30 transition-all duration-200"
                >
                  Explore All {totalCourseCount} Courses
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to={getDashboardPath()}
                  className="inline-flex items-center gap-2 bg-slate-950/45 hover:bg-slate-950/65 backdrop-blur-xs border border-white/40 hover:border-amber-300 hover:-translate-y-0.5 text-white font-bold text-sm px-5 py-3 rounded-xl shadow-md transition-all duration-200"
                >
                  {user ? 'Go to My Dashboard' : 'Create Free Account'}
                </Link>
              </div>
            </div>
          </div>

          {/* Right Hero Interactive Visual Preview */}
          <div className="lg:col-span-5 animate-hero-enter-delay">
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
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 scroll-mt-20"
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
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5 cursor-pointer ${
                selectedCategory === 'all' && !searchQuery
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
                  onClick={() => {
                    setSelectedCategory(String(cat.id));
                    setSearchQuery('');
                  }}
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