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
    title: 'Timed Quizzes & Grading',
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
          HERO SECTION (Animated Low-Opacity Banner + Transparent Brand Gradient Overlay)
          ========================================== */}
      <section className="relative overflow-hidden border-b border-slate-200/80 dark:border-slate-800 bg-slate-50 dark:bg-slate-950">
        
        
        
        
        {/* This is another option for banner opasity more  for layer 1 and 2*/}

        {/* Layer 1: Animated Background Banner Image */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <img
            src="/hero-banner.jpg"
            alt=""
            className="w-full h-full object-cover object-center opacity-70 dark:opacity-55 animate-hero-banner select-none"
          />
        </div>

        {/* Layer 2: Transparent Blue-Indigo-Cyan Brand Gradient Overlay */}
        <div
          className="pointer-events-none absolute inset-0 bg-linear-to-r from-white/80 via-blue-50/45 to-blue-600/15 dark:from-slate-950/80 dark:via-blue-950/55 dark:to-cyan-950/25"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-slate-50/60 via-transparent to-blue-600/5 dark:from-slate-950/70 dark:via-transparent dark:to-blue-900/15"
          aria-hidden="true"
        />




        {/*  ምስሉ አሁንም የበለጠ ደምቆ እንዲታይ ከፈለግህ opacity-70 dark:opacity-55 የሚለውን ወደ opacity-85 dark:opacity-65 እና from-white/80 via-blue-50/45 የሚለውን ወደ from-white/70 via-blue-50/30 መቀየር ትችላለህ። */}



        {/* This is another option for banner opasity less for layer 1 and 2 */}

        {/* Layer 1: Animated Low-Opacity Background Banner Image  , this is comment*/}
        {/* <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <img
            src="/hero-banner.jpg"
            alt=""
            className="w-full h-full object-cover object-center opacity-30 dark:opacity-25 animate-hero-banner select-none"
          />
        </div> */}

        {/* Layer 2: Transparent Blue-Indigo-Cyan Brand Gradient Overlay this is comment*/}

        {/* <div
          className="pointer-events-none absolute inset-0 bg-linear-to-r from-white/90 via-blue-50/75 to-blue-600/25 dark:from-slate-950/90 dark:via-blue-950/80 dark:to-cyan-950/50"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-linear-to-t from-slate-50/85 via-transparent to-blue-600/10 dark:from-slate-950/90 dark:via-transparent dark:to-blue-900/20"
          aria-hidden="true"
        /> */}



        
  
        {/* Subtle Decorative Brand Orbs */}
        <div
          className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full bg-blue-500/15 dark:bg-blue-500/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 right-1/4 w-72 h-72 rounded-full bg-amber-400/15 dark:bg-amber-400/10 blur-3xl"
          aria-hidden="true"
        />

        {/* Layer 3: Foreground Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 grid lg:grid-cols-12 gap-10 items-center">
          {/* Left Hero Copy & Search */}
          <div className="lg:col-span-7 space-y-6 animate-hero-enter">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/80 dark:bg-slate-900/75 backdrop-blur-sm border border-blue-200/80 dark:border-blue-800 text-blue-700 dark:text-cyan-300 text-xs font-bold uppercase tracking-wide shadow-xs">
              <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              Interactive Full-Stack Coding Platform
            </span>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-[1.1]">
              Learn to Code by{' '}
              <span className="brand-text-gradient">Building</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-700 dark:text-slate-200 max-w-xl leading-relaxed font-medium">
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
                  className="w-full pl-10 pr-9 py-3 border border-slate-300/90 dark:border-slate-700 bg-white/95 dark:bg-slate-900/90 backdrop-blur-xs rounded-xl text-sm shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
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
                className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-6 py-3 rounded-xl shadow-md shadow-blue-600/25 transition cursor-pointer shrink-0"
              >
                Find Courses
              </button>
            </form>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/courses"
                className="inline-flex items-center gap-2 bg-linear-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-700 hover:via-indigo-700 hover:to-cyan-700 text-white font-semibold text-sm px-5 py-3 rounded-xl shadow-md shadow-blue-600/25 transition"
              >
                Explore Full Catalog
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to={getDashboardPath()}
                className="inline-flex items-center gap-2 bg-white/90 dark:bg-slate-900/85 backdrop-blur-xs border border-slate-300 dark:border-slate-700 hover:border-blue-400 dark:hover:border-cyan-500 text-slate-800 dark:text-slate-100 font-semibold text-sm px-5 py-3 rounded-xl shadow-xs transition"
              >
                {user ? 'Go to My Dashboard' : 'Create Free Account'}
              </Link>
            </div>
          </div>

          {/* Right Hero Interactive Visual Preview */}
          <div className="lg:col-span-5 animate-hero-enter-delay">
            <div className="p-0.5 rounded-2xl bg-linear-to-br from-blue-500 via-cyan-400 to-amber-400 shadow-2xl shadow-blue-950/25">
              <div className="bg-slate-950/95 backdrop-blur-md text-slate-100 rounded-[14px] overflow-hidden">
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
                className="bg-white border border-slate-200 hover:border-blue-300 dark:hover:border-blue-700 rounded-2xl shadow-sm hover:shadow-md transition p-6 space-y-3"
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
            <span className="text-xs font-bold uppercase tracking-wide text-blue-600 dark:text-cyan-400">
              Start Learning Today
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Featured Courses
            </h2>
          </div>
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-cyan-400 hover:underline self-start sm:self-auto"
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
                className="group bg-white border border-slate-200 rounded-2xl shadow-sm hover:shadow-md hover:border-blue-400 dark:hover:border-cyan-600 transition overflow-hidden flex flex-col"
              >
                {course.thumbnail_url ? (
                  <img
                    src={course.thumbnail_url}
                    alt={course.title}
                    className="w-full h-44 object-cover border-b border-slate-200"
                  />
                ) : (
                  <div className="w-full h-44 bg-linear-to-br from-blue-600 via-indigo-600 to-cyan-500 p-6 flex flex-col justify-between text-white">
                    <span className="text-[11px] font-bold uppercase tracking-wider bg-white/20 backdrop-blur-xs px-2.5 py-1 rounded-full self-start">
                      {course.category_name}
                    </span>
                    <Code2 className="w-10 h-10 text-amber-300/90" />
                  </div>
                )}

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase text-blue-600 dark:text-cyan-400">
                        {course.category_name}
                      </span>
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300">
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

                  <div className="border-t border-slate-100 pt-3.5 flex items-center justify-between text-xs text-slate-500">
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" />
                        {course.student_count || 0}
                      </span>
                      {course.estimated_duration && (
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" />
                          {course.estimated_duration}
                        </span>
                      )}
                    </div>
                    <span className="font-semibold text-blue-600 dark:text-cyan-400 group-hover:translate-x-0.5 transition">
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
              className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 space-y-3"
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
        <div className="relative overflow-hidden bg-linear-to-r from-blue-700 via-indigo-700 to-cyan-600 rounded-3xl p-8 sm:p-12 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-lg shadow-blue-900/15">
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
              className="inline-flex items-center gap-2 bg-white text-blue-700 hover:bg-amber-50 font-bold text-sm px-6 py-3 rounded-xl shadow-sm transition"
            >
              {user ? 'Open Dashboard' : 'Get Started Free'}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/verify"
              className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 border border-white/30 text-white font-semibold text-sm px-5 py-3 rounded-xl transition"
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