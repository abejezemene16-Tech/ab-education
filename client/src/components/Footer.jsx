import { Link } from 'react-router-dom';
import { Code2, BookOpen, ShieldCheck, Award } from 'lucide-react';

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 mt-16 transition-colors print:hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand Column */}
          <div className="space-y-3 sm:col-span-2 lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white font-extrabold flex items-center justify-center shadow-xs">
                AB
              </div>
              <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                <span className="text-blue-600 dark:text-blue-400">AB</span> Education
              </span>
            </Link>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-xs">
              Learn to code by building. Master web development through interactive tutorials, a
              sandboxed live code editor, auto-graded exercises, and QR-verified certificates.
            </p>
          </div>

          {/* Platform Links */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Platform
            </h3>
            <ul className="space-y-2 text-xs font-medium text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/" className="hover:text-blue-600 dark:hover:text-blue-400 transition">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/courses"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition"
                >
                  Browse Courses
                </Link>
              </li>
              <li>
                <Link
                  to="/verify"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition"
                >
                  Verify Certificate
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition"
                >
                  Create Free Account
                </Link>
              </li>
            </ul>
          </div>

          {/* Core Features */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Learning Experience
            </h3>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-400">
              <li className="flex items-center gap-2">
                <Code2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                <span>Monaco Live Code Sandbox</span>
              </li>
              <li className="flex items-center gap-2">
                <BookOpen className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                <span>Structured Modules &amp; Lessons</span>
              </li>
              <li className="flex items-center gap-2">
                <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                <span>Timed Quizzes &amp; Auto-Grading</span>
              </li>
              <li className="flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                <span>Public QR Certificate Verification</span>
              </li>
            </ul>
          </div>

          {/* Account Access */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
              Get Started
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Sign in as a student to track progress or join as an instructor to publish interactive
              coding courses.
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Link
                to="/login"
                className="text-xs font-semibold px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="text-xs font-semibold px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition"
              >
                Join Free
              </Link>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-200 dark:border-slate-800 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <p>&copy; {year} AB Education. All rights reserved.</p>
          <p>Interactive Full-Stack Programming Education Platform</p>
        </div>
      </div>
    </footer>
  );
}