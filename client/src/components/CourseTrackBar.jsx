import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Search, ArrowRight, X } from 'lucide-react';
import api from '../api/axios';

const CORE_TRACKS = [
  {
    key: 'html-css',
    label: 'HTML & CSS',
    match: (text) => text.includes('html') || text.includes('css'),
  },
  {
    key: 'javascript',
    label: 'JavaScript',
    match: (text) => text.includes('javascript'),
  },
  {
    key: 'react',
    label: 'React',
    match: (text) => text.includes('react') && !text.includes('native'),
  },
  {
    key: 'python',
    label: 'Python',
    match: (text) => text.includes('python'),
  },
  {
    key: 'mobile-app',
    label: 'Mobile App',
    match: (text) => text.includes('mobile') || text.includes('react native'),
  },
  {
    key: 'ai-ml',
    label: 'AI & ML',
    match: (text) =>
      text.includes('machine learning') ||
      text.includes('ai &') ||
      text.includes('artificial intelligence'),
  },
  {
    key: 'git-github',
    label: 'Git & GitHub',
    match: (text) => text.includes('git'),
  },
  {
    key: 'database-sql',
    label: 'Database & SQL',
    match: (text) => text.includes('database') || text.includes('mysql') || text.includes('sql'),
  },
  {
    key: 'nodejs-backend',
    label: 'Node.js & Backend',
    match: (text) => text.includes('node') || text.includes('backend'),
  },
];

export default function CourseTrackBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const scrollRef = useRef(null);

  const [courses, setCourses] = useState([]);
  const [searchInput, setSearchInput] = useState('');
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadCourses = async () => {
      try {
        const res = await api.get('/courses');
        if (isMounted) {
          setCourses(res.data.courses || []);
        }
      } catch {
        if (isMounted) setCourses([]);
      }
    };

    loadCourses();

    return () => {
      isMounted = false;
    };
  }, []);

  // 9ኙን ዋና ኮርሶች ከ MySQL ዳታ ጋር ያገናኛል፤ ሌላ አዲስ Published ኮርስ ካለም በራሱ ይጨምረዋል
  const trackItems = useMemo(() => {
    const usedCourseIds = new Set();

    const mappedCore = CORE_TRACKS.map((track) => {
      const matched = courses.find((course) => {
        if (usedCourseIds.has(course.id)) return false;
        const searchable = `${course.title || ''} ${course.category_name || ''}`.toLowerCase();
        return track.match(searchable);
      });

      if (matched) usedCourseIds.add(matched.id);

      return {
        key: track.key,
        label: track.label,
        courseId: matched ? String(matched.id) : null,
      };
    });

    const extraCourses = courses
      .filter((course) => !usedCourseIds.has(course.id))
      .map((course) => ({
        key: `course-${course.id}`,
        label: course.category_name || course.title,
        courseId: String(course.id),
      }));

    return [...mappedCore, ...extraCourses];
  }, [courses]);

  const totalCourseCount = courses.length > 0 ? courses.length : 9;

  // አሁን ያለንበትን ገጽ አይቶ የትኛው ኮርስ እንደተመረጠ (Active) ይለያል
  const activeCourseId = useMemo(() => {
    const courseMatch = location.pathname.match(/^\/(?:instructor\/)?courses\/(\d+)/);
    return courseMatch ? courseMatch[1] : null;
  }, [location.pathname]);

  const activeTrackParam = useMemo(() => {
    const params = new URLSearchParams(location.search);
    return params.get('track');
  }, [location.search]);

  const isExploreAllActive =
    location.pathname === '/courses' && !activeCourseId && !activeTrackParam;

  const updateScrollButtons = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    setCanScrollLeft(el.scrollLeft > 4);
    setCanScrollRight(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const frameId = window.requestAnimationFrame(updateScrollButtons);
    window.addEventListener('resize', updateScrollButtons);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener('resize', updateScrollButtons);
    };
  }, [trackItems, updateScrollButtons]);

  // የተመረጠው (Active) ኮርስ ቁልፍ በራሱ ወደ መሃል እንዲታይ ያመጣዋል
  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const activeBtn = el.querySelector('[data-active="true"]');
    if (activeBtn) {
      activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  }, [activeCourseId, activeTrackParam, trackItems]);

  const handleScroll = (direction) => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollBy({
      left: direction === 'left' ? -220 : 220,
      behavior: 'smooth',
    });
  };

  const handleTrackClick = (item) => {
    if (item.courseId) {
      navigate(`/courses/${item.courseId}`);
    } else {
      navigate(`/courses?track=${encodeURIComponent(item.key)}`);
    }
  };

  const handleBarSearch = (e) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (trimmed) {
      navigate(`/courses?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/courses');
    }
  };

  return (
    <div
      aria-label="Course quick navigation"
      className="bg-slate-900/95 dark:bg-slate-950 border-t border-slate-800 text-white"
    >
      <div className="max-w-7xl mx-auto px-2 sm:px-4 lg:px-6 py-1.5 md:py-0 md:h-11 flex flex-col md:flex-row md:items-center gap-1.5 md:gap-2">
        {/* Left & Center: Scrollable Course Pills with < / > Arrows */}
        <div className="flex-1 min-w-0 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleScroll('left')}
            disabled={!canScrollLeft}
            aria-label="Scroll courses left"
            className={`inline-flex items-center justify-center w-6 h-6 rounded-full border shrink-0 transition ${
              canScrollLeft
                ? 'bg-slate-950/70 hover:bg-blue-600/75 text-white border-slate-700 hover:border-blue-400/70 cursor-pointer'
                : 'bg-slate-950/30 text-slate-500 border-slate-800 opacity-45 cursor-default'
            }`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>

          <div
            ref={scrollRef}
            onScroll={updateScrollButtons}
            className="flex-1 flex items-center gap-1.5 overflow-x-auto no-scrollbar scroll-smooth py-0.5 px-0.5"
          >
            {trackItems.map((item) => {
              const isSelected =
                (activeCourseId && item.courseId === activeCourseId) ||
                (!activeCourseId && activeTrackParam === item.key);

              return (
                <button
                  key={item.key}
                  type="button"
                  data-active={isSelected ? 'true' : 'false'}
                  aria-current={isSelected ? 'page' : undefined}
                  onClick={() => handleTrackClick(item)}
                  className={`text-[11px] sm:text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap shrink-0 transition cursor-pointer ${
                    isSelected
                      ? 'bg-blue-600/80 text-white border border-blue-400/80'
                      : 'bg-slate-950/55 hover:bg-blue-600/70 text-white border border-slate-700/80 hover:border-blue-400/70'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => handleScroll('right')}
            disabled={!canScrollRight}
            aria-label="Scroll courses right"
            className={`inline-flex items-center justify-center w-6 h-6 rounded-full border shrink-0 transition ${
              canScrollRight
                ? 'bg-slate-950/70 hover:bg-blue-600/75 text-white border-slate-700 hover:border-blue-400/70 cursor-pointer'
                : 'bg-slate-950/30 text-slate-500 border-slate-800 opacity-45 cursor-default'
            }`}
          >
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Right Side: Compact Search Box + Find Courses + Explore All 9 Courses */}
        <div className="shrink-0 flex items-center gap-1.5 md:pl-2 md:border-l md:border-slate-700/80">
          <form onSubmit={handleBarSearch} className="flex-1 md:flex-initial flex items-center gap-1.5">
            <div className="relative flex-1 md:w-36 lg:w-44">
              <Search className="w-3.5 h-3.5 text-blue-600 dark:text-yellow-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search courses..."
                aria-label="Search courses"
                className="w-full pl-7 pr-6 py-1 rounded-full bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-500 dark:placeholder:text-slate-400 text-[11px] font-medium border border-slate-300 dark:border-slate-700 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30 transition"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 dark:hover:text-white cursor-pointer"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-blue-600/85 hover:bg-blue-600 text-white border border-blue-500/60 transition cursor-pointer whitespace-nowrap shrink-0"
            >
              <Search className="w-3 h-3" />
              <span className="hidden xl:inline">Find Courses</span>
              <span className="xl:hidden">Find</span>
            </button>
          </form>

          <Link
            to="/courses"
            className={`inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1 rounded-full whitespace-nowrap shrink-0 transition ${
              isExploreAllActive
                ? 'bg-blue-600/85 text-white border border-blue-400/80'
                : 'bg-slate-950/60 hover:bg-blue-600/80 text-white border border-slate-700/80 hover:border-blue-400/70'
            }`}
          >
            <span>Explore All {totalCourseCount}</span>
            <ArrowRight className="w-3 h-3" />
          </Link>
        </div>
      </div>
    </div>
  );
}