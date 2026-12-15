import { Link } from 'react-router-dom';
import {
  BookOpen,
  Users,
  Code2,
  Target,
  Eye,
  Compass,
  Award,
  CheckCircle2,
  Terminal,
  ShieldCheck,
  ArrowRight,
  Layers,
  Sparkles,
} from 'lucide-react';

const ABOUT_TABS = [
  { id: 'story', label: 'About AB Education', path: '/about' },
  { id: 'team', label: 'Team', path: '/about/team' },
  { id: 'methodology', label: 'Methodology', path: '/about/methodology' },
];

const TEAM_MEMBERS = [
  {
    name: 'Abeje Zemene',
    role: 'Founder & Lead Full-Stack Engineer',
    specialty: 'React, Node.js, MySQL, System Architecture & Interactive Sandboxes',
    initials: 'AZ',
  },
  {
    name: 'Yirdaw Alemu',
    role: 'Senior Curriculum Architect',
    specialty: 'Web Engineering, JavaScript, Python & Practical Lab Design',
    initials: 'YA',
  },
  {
    name: 'AB Education Assessment Board',
    role: 'Academic & Quality Verification',
    specialty: 'Automated Rule Evaluation, Timed Exams & QR Certificate Standards',
    initials: 'AB',
  },
];

const METHODOLOGY_STEPS = [
  {
    step: '01',
    title: 'Structured Concept Modules',
    description:
      'Every track breaks complex engineering topics into focused modules with clear learning objectives and downloadable reference notes.',
    icon: Layers,
  },
  {
    step: '02',
    title: 'In-Browser Live Code Sandbox',
    description:
      'Students write real HTML, CSS, and JavaScript side by side with instant sandboxed preview and live console output — zero setup required.',
    icon: Code2,
  },
  {
    step: '03',
    title: 'Automated Rule Evaluation',
    description:
      'Exercises validate DOM structure, CSS styling, JavaScript logic, and console output automatically with instant actionable feedback.',
    icon: Terminal,
  },
  {
    step: '04',
    title: 'Timed Exams & QR-Verified Credentials',
    description:
      'Learners prove mastery through graded exams and unlock printable graduation diplomas backed by unique QR verification codes.',
    icon: Award,
  },
];

export default function About({ section = 'story' }) {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Top Hero Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xs overflow-hidden">
        <div className="h-1.5 w-full bg-yellow-400" />
        <div className="p-6 sm:p-10 space-y-6">
          <div className="space-y-2 max-w-3xl">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-yellow-300 border border-blue-200 dark:border-blue-800">
              <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
              AB Education Academy
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              {section === 'team'
                ? 'Instructors & Engineering Team'
                : section === 'methodology'
                  ? 'Interactive Learning Methodology'
                  : 'Story, Mission & Vision'}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
              {section === 'team'
                ? 'Meet the educators and software engineers building hands-on programming education for modern developers.'
                : section === 'methodology'
                  ? 'How AB Education combines structured lessons, live code sandboxes, automated checks, and QR-verified credentials.'
                  : 'Built to transform passive tutorial reading into active software engineering practice.'}
            </p>
          </div>

          {/* 3-Tab Switcher matching About Dropdown */}
          <div className="flex flex-wrap items-center gap-2 pt-1">
            {ABOUT_TABS.map((tab) => {
              const active = section === tab.id;
              return (
                <Link
                  key={tab.id}
                  to={tab.path}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
                    active
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-700 hover:text-blue-700 dark:hover:text-yellow-300'
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </div>
        </div>
      </div>

      {/* ==========================================
          SECTION 1: ABOUT AB EDUCATION (Story, Mission & Vision)
          ========================================== */}
      {section === 'story' && (
        <div className="space-y-6">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs p-6 sm:p-8 space-y-4 interactive-panel">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                <Compass className="w-5 h-5 text-yellow-400" />
              </div>
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Our Story</h2>
            </div>
            <p className="text-sm sm:text-base text-slate-700 dark:text-slate-200 leading-relaxed">
              AB Education was created to solve a common gap in online programming education: most
              learners read articles or watch videos without writing, running, and testing real
              code. Inspired by the clarity of W3Schools and engineered as a full-stack interactive
              academy, AB Education brings lessons, a live Monaco code editor, automated exercise
              checks, timed quizzes, and QR-verified graduation certificates into one unified
              platform.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs p-6 sm:p-8 space-y-3 interactive-card">
              <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                <Target className="w-5 h-5 text-yellow-400" />
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">Our Mission</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                To empower aspiring developers everywhere to learn programming by building real
                projects, receiving immediate automated feedback, and earning verifiable credentials
                that demonstrate true practical skill.
              </p>
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs p-6 sm:p-8 space-y-3 interactive-card">
              <div className="w-11 h-11 rounded-xl bg-yellow-400 text-slate-950 flex items-center justify-center">
                <Eye className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">Our Vision</h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                To become a trusted, accessible standard for interactive coding education where
                every student, instructor, and employer can verify mastery transparently through
                real code and QR-authenticated diplomas.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ==========================================
          SECTION 2: TEAM (Instructors & Engineering)
          ========================================== */}
      {section === 'team' && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-3 gap-6">
            {TEAM_MEMBERS.map((member) => (
              <div
                key={member.name}
                className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-4 interactive-card"
              >
                <div className="w-14 h-14 rounded-2xl bg-blue-600 text-white font-extrabold text-lg flex items-center justify-center border-b-4 border-yellow-400">
                  {member.initials}
                </div>
                <div className="space-y-1">
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {member.name}
                  </h3>
                  <p className="text-xs font-bold uppercase tracking-wide text-blue-600 dark:text-yellow-400">
                    {member.role}
                  </p>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {member.specialty}
                </p>
              </div>
            ))}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 interactive-panel">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-yellow-400 text-slate-950 flex items-center justify-center shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Role-Based Academic Governance
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                  Instructors author structured modules, coding labs, and exams while platform
                  administrators ensure quality and credential integrity.
                </p>
              </div>
            </div>
            <Link
              to="/courses"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shrink-0 transition"
            >
              Explore Courses
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      )}

      {/* ==========================================
          SECTION 3: METHODOLOGY (Interactive Code & Checks)
          ========================================== */}
      {section === 'methodology' && (
        <div className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {METHODOLOGY_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs p-6 space-y-3 interactive-card"
                >
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                      <Icon className="w-5 h-5 text-yellow-400" />
                    </div>
                    <span className="font-mono text-xs font-extrabold px-2.5 py-1 rounded-full bg-yellow-400 text-slate-950">
                      STEP {item.step}
                    </span>
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>

          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 interactive-panel">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-blue-600 text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-yellow-400" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  100% Completion &amp; Assessment Standard
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 mt-0.5">
                  Certificates are unlocked only after every lesson is completed and every course
                  exam is passed.
                </p>
              </div>
            </div>
            <Link
              to="/verify"
              className="inline-flex items-center gap-2 bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-xs font-bold px-4 py-2.5 rounded-xl shrink-0 transition"
            >
              <CheckCircle2 className="w-4 h-4" />
              Verify a Certificate
            </Link>
          </div>
        </div>
      )}

      {/* Bottom Quick Action */}
      <div className="bg-blue-600/90 dark:bg-blue-900/90 border-t-4 border-yellow-400 rounded-3xl p-7 sm:p-9 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-xl sm:text-2xl font-extrabold">Ready to start learning?</h2>
          <p className="text-xs sm:text-sm text-blue-100">
            Browse all interactive courses or verify an official AB Education graduation diploma.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <Link
            to="/courses"
            className="inline-flex items-center gap-1.5 bg-yellow-400 hover:bg-yellow-300 text-slate-950 text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl transition"
          >
            <BookOpen className="w-4 h-4" />
            Browse Courses
          </Link>
        </div>
      </div>
    </div>
  );
}