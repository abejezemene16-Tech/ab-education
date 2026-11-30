import { Link } from 'react-router-dom';
import {
  Mail,
  Phone,
  MapPin,
  Home,
  BookOpen,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import BrandLogo from './BrandLogo';

function TelegramIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="w-4 h-4">
      <path d="M21.94 4.66a1.5 1.5 0 0 0-1.6-.25L2.9 11.44a1.25 1.25 0 0 0 .08 2.34l4.18 1.38 1.54 4.92a1.1 1.1 0 0 0 1.84.45l2.33-2.36 4.44 3.26a1.45 1.45 0 0 0 2.28-.86l2.63-14.47a1.5 1.5 0 0 0-.28-1.44ZM9.74 14.43l-.66 3.09-1.08-3.44 9.26-6.25-7.52 6.6Z" />
    </svg>
  );
}

function TikTokIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="w-4 h-4">
      <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.4a6.33 6.33 0 0 0-.86-.06A6.34 6.34 0 0 0 3.14 15.68a6.34 6.34 0 0 0 10.86 4.43 6.27 6.27 0 0 0 1.82-4.44V8.81a8.16 8.16 0 0 0 4.77 1.52V6.88c-.34 0-.68-.07-1-.19Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="w-4 h-4"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="w-4 h-4">
      <path d="M6.94 5a2 2 0 1 1-4-.002 2 2 0 0 1 4 .002ZM7 8.48H3V21h4V8.48Zm6.32 0H9.34V21h3.94v-6.57c0-3.66 4.77-4 4.77 0V21H22v-7.93c0-6.17-7.06-5.94-8.72-2.91l.04-1.68Z" />
    </svg>
  );
}

const SOCIAL_LINKS = [
  {
    name: 'Telegram',
    href: 'https://t.me/abeducation',
    icon: TelegramIcon,
    hoverClass: 'hover:bg-sky-500 hover:border-sky-500 hover:text-white',
  },
  {
    name: 'TikTok',
    href: 'https://www.tiktok.com/@abeducation',
    icon: TikTokIcon,
    hoverClass: 'hover:bg-slate-900 dark:hover:bg-cyan-500 hover:border-slate-900 dark:hover:border-cyan-500 hover:text-white',
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/abeducation',
    icon: InstagramIcon,
    hoverClass: 'hover:bg-pink-600 hover:border-pink-600 hover:text-white',
  },
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/company/abeducation',
    icon: LinkedInIcon,
    hoverClass: 'hover:bg-blue-700 hover:border-blue-700 hover:text-white',
  },
];

export default function Footer() {
  return (
    <footer className="mt-16 print:hidden">
      {/* Top Subtle Brand Gradient Accent Line */}
      <div className="h-1 w-full bg-linear-to-r from-blue-600 via-cyan-500 to-amber-400" />

      {/* Main Footer Section with Subtle Brand Gradient */}
      <div className="bg-linear-to-br from-blue-50/90 via-slate-50 to-cyan-50/85 dark:from-slate-950 dark:via-blue-950/60 dark:to-slate-900 border-t border-blue-200/60 dark:border-blue-900/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Column 1: Brand Identity & Social Media */}
          <div className="lg:col-span-5 space-y-4">
            <Link to="/" className="inline-block hover:opacity-95 transition">
              <BrandLogo size="md" />
            </Link>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed max-w-md">
              Interactive coding and technology academy offering hands-on courses in HTML &amp; CSS,
              JavaScript, React, Python, Mobile App Development, and AI &amp; Machine Learning with
              QR-verified graduation certificates.
            </p>

            {/* Social Media Icons */}
            <div className="pt-1 space-y-2.5">
              <p className="text-xs font-bold uppercase tracking-wider text-blue-700 dark:text-cyan-400">
                Follow Us
              </p>
              <div className="flex flex-wrap items-center gap-2.5">
                {SOCIAL_LINKS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <a
                      key={item.name}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.name}
                      title={item.name}
                      className={`inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white dark:bg-slate-900/80 border border-blue-200/80 dark:border-slate-700 text-blue-700 dark:text-cyan-300 shadow-2xs hover:-translate-y-0.5 transition-all duration-200 ${item.hoverClass}`}
                    >
                      <Icon />
                    </a>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Column 2: Quick Platform Links */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-blue-700 dark:text-cyan-400">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/"
                  className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-cyan-300 transition"
                >
                  <Home className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
                  <span>Home</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/courses"
                  className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-cyan-300 transition"
                >
                  <BookOpen className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
                  <span>Browse All Courses</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/verify"
                  className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-cyan-300 transition"
                >
                  <ShieldCheck className="w-4 h-4 text-amber-500" />
                  <span>Verify Certificate</span>
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-cyan-300 transition"
                >
                  <UserPlus className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Create Free Account</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Contact Info with Icons */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-blue-700 dark:text-cyan-400">
              Contact Us
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href="mailto:info@abeducation.com"
                  className="flex items-start gap-3 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-cyan-300 transition"
                >
                  <span className="w-9 h-9 rounded-xl bg-blue-100/80 dark:bg-blue-950/70 text-blue-700 dark:text-cyan-300 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </span>
                  <span className="pt-0.5">
                    <span className="block text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Email
                    </span>
                    <span className="font-medium break-all">info@abeducation.com</span>
                  </span>
                </a>
              </li>

              <li>
                <a
                  href="tel:+251911000000"
                  className="flex items-start gap-3 text-slate-700 dark:text-slate-300 hover:text-blue-600 dark:hover:text-cyan-300 transition"
                >
                  <span className="w-9 h-9 rounded-xl bg-cyan-100/80 dark:bg-cyan-950/70 text-cyan-700 dark:text-cyan-300 flex items-center justify-center shrink-0">
                    <Phone className="w-4 h-4" />
                  </span>
                  <span className="pt-0.5">
                    <span className="block text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Phone
                    </span>
                    <span className="font-medium">+251 911 000 000</span>
                  </span>
                </a>
              </li>

              <li className="flex items-start gap-3 text-slate-700 dark:text-slate-300">
                <span className="w-9 h-9 rounded-xl bg-amber-100/80 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </span>
                <span className="pt-0.5">
                  <span className="block text-[11px] font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    Address
                  </span>
                  <span className="font-medium">Bahir Dar, Ethiopia</span>
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Distinct Bottom Copyright Bar */}
      <div className="bg-linear-to-r from-blue-950 via-indigo-950 to-slate-950 text-blue-100 border-t border-cyan-400/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <p className="font-semibold tracking-wide text-center sm:text-left">
            &copy; 2026 <span className="text-amber-300 font-bold">AB Education plc.</span> All
            rights reserved.
          </p>
          <p className="text-blue-200/80">
            Learn to Code by Building • Interactive E-Learning Platform
          </p>
        </div>
      </div>
    </footer>
  );
}