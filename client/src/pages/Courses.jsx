import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Search,
  BookOpen,
  Users,
  Clock,
  GraduationCap,
  Filter,
  ArrowRight,
  X,
} from 'lucide-react';
import api from '../api/axios';

const TRACK_SEARCH_MAP = {
  'html-css': 'HTML',
  javascript: 'JavaScript',
  react: 'React',
  python: 'Python',
  'mobile-app': 'Mobile',
  'ai-ml': 'AI',
  'git-github': 'Git',
  'database-sql': 'Database',
  'nodejs-backend': 'Node.js',
};

export default function Courses() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedDifficulty, setSelectedDifficulty] = useState('');

  const urlSearch = searchParams.get('search');
  const urlTrack = searchParams.get('track');
  const search = urlSearch !== null ? urlSearch : TRACK_SEARCH_MAP[urlTrack] || '';

  const handleSearchChange = (value) => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('track');
    if (value) {
      nextParams.set('search', value);
    } else {
      nextParams.delete('search');
    }
    setSearchParams(nextParams, { replace: true });
  };

  useEffect(() => {
    let isMounted = true;
    const loadCategories = async () => {
      try {
        const res = await api.get('/categories');
        if (isMounted) setCategories(res.data.categories || []);
      } catch {
        // ignore
      }
    };
    loadCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    let isMounted = true;
    const loadCourses = async () => {
      try {
        const params = {};
        if (search.trim()) params.search = search.trim();
        if (selectedCategory) params.category = selectedCategory;
        if (selectedDifficulty) params.difficulty = selectedDifficulty;

        const res = await api.get('/courses', { params });
        if (isMounted) setCourses(res.data.courses || []);
      } catch {
        if (isMounted) setCourses([]);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    const timer = setTimeout(loadCourses, 250);
    return () => {
      isMounted = false;
      clearTimeout(timer);
    };
  }, [search, selectedCategory, selectedDifficulty]);

  const hasActiveFilters = Boolean(search.trim() || selectedCategory || selectedDifficulty);

  const handleResetFilters = () => {
    setSearchParams({}, { replace: true });
    setSelectedCategory('');
    setSelectedDifficulty('');
  };

  const difficultyColors = {
    Beginner: 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300',
    Intermediate: 'bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300',
    Advanced: 'bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300',
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="bg-white border border-blue-200/75 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden interactive-panel">
        <div className="h-1.5 w-full bg-linear-to-r from-blue-600 via-cyan-500 to-amber-400" />
        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wide text-blue-600 dark:text-cyan-400">
                Course Catalog
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Explore Interactive Courses
              </h1>
            </div>
            <span className="text-xs font-bold px-3.5 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-cyan-300 border border-blue-200/80 dark:border-cyan-500/30">
              {courses.length} {courses.length === 1 ? 'Course' : 'Courses'} Available
            </span>
          </div>

          <p className="text-sm text-slate-600 mt-2 max-w-3xl">
            Master HTML &amp; CSS, JavaScript, React, Python, Mobile App Development, AI &amp;
            Machine Learning, Git &amp; GitHub, Database &amp; SQL, and Node.js Backend with
            structured modules, live exercises, and graded exams.
          </p>

          {/* Search & Filters */}
          <div className="mt-6 grid sm:grid-cols-12 gap-3">
            <div className="sm:col-span-6 relative">
              <Search className="w-4 h-4 text-blue-600 dark:text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search HTML, JavaScript, React, Python, Git, SQL, Node.js..."
                className="w-full pl-10 pr-9 py-2.5 border border-slate-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => handleSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <div className="sm:col-span-3 relative">
              <Filter className="w-4 h-4 text-blue-600 dark:text-cyan-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.slug}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-3">
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="w-full px-4 py-2.5 border border-slate-300 rounded-xl text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-600"
              >
                <option value="">All Levels</option>
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Course Grid */}
      {loading ? (
        <div className="py-16 text-center text-sm text-slate-500">Loading courses...</div>
      ) : courses.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center space-y-3">
          <BookOpen className="w-10 h-10 text-blue-500 mx-auto" />
          <h2 className="text-lg font-bold text-slate-900">No matching courses found</h2>
          <p className="text-sm text-slate-600">
            Try clearing your search filters or check back once instructors publish new courses.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition cursor-pointer"
            >
              Reset Filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map((course) => (
            <Link
              key={course.id}
              to={`/courses/${course.id}`}
              className="group bg-white border border-blue-200/70 dark:border-slate-800 rounded-2xl shadow-sm overflow-hidden flex flex-col interactive-card"
            >
              {/* Brand Top Accent Strip */}
              <div className="h-1 w-full bg-linear-to-r from-blue-600 via-cyan-500 to-amber-400" />

              {/* Full 16:9 Uncropped Interactive Banner Image above Description */}
              <div className="aspect-video w-full bg-slate-950 relative overflow-hidden border-b border-slate-200 dark:border-slate-800">
                {course.thumbnail_url ? (
                  <img
                    src={course.thumbnail_url}
                    alt={course.title}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                  />
                ) : (
                  <div className="w-full h-full bg-linear-to-br from-blue-600 via-indigo-700 to-cyan-600 flex items-center justify-center text-white/90">
                    <GraduationCap className="w-14 h-14 opacity-80" />
                  </div>
                )}
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-xs font-bold uppercase tracking-wide text-blue-600 dark:text-cyan-400">
                    {course.category_name}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full ${
                      difficultyColors[course.difficulty] || 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {course.difficulty}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 dark:group-hover:text-cyan-400 transition line-clamp-2">
                  {course.title}
                </h3>
                <p className="text-sm text-slate-600 mt-2 line-clamp-2 flex-1">
                  {course.description}
                </p>

                <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between gap-2 text-xs text-slate-500">
                  <div className="flex items-center gap-3 shrink-0">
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
    </div>
  );
}