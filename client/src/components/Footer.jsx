import { Link } from 'react-router-dom';
import {
  Mail,
  Phone,
  MapPin,
  Home,
  BookOpen,
  ShieldCheck,
  UserPlus,
  ArrowUpRight,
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
    hoverClass: 'hover:bg-sky-500 hover:border-sky-300 hover:text-white hover:shadow-sky-500/30',
  },
  {
    name: 'TikTok',
    href: 'https://www.tiktok.com/@abeducation',
    icon: TikTokIcon,
    hoverClass: 'hover:bg-cyan-500 hover:border-cyan-200 hover:text-slate-950 hover:shadow-cyan-500/30',
  },
  {
    name: 'Instagram',
    href: 'https://www.instagram.com/abeducation',
    icon: InstagramIcon,
    hoverClass: 'hover:bg-pink-600 hover:border-pink-300 hover:text-white hover:shadow-pink-500/30',
  },
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/company/abeducation',
    icon: LinkedInIcon,
    hoverClass: 'hover:bg-blue-600 hover:border-blue-300 hover:text-white hover:shadow-blue-500/30',
  },
];

const QUICK_LINKS = [
  { to: '/', label: 'Home', icon: Home, iconColor: 'text-cyan-300' },
  { to: '/courses', label: 'Browse All Courses', icon: BookOpen, iconColor: 'text-cyan-300' },
  { to: '/verify', label: 'Verify Certificate', icon: ShieldCheck, iconColor: 'text-amber-300' },
  { to: '/register', label: 'Create Free Account', icon: UserPlus, iconColor: 'text-sky-300' },
];

export default function Footer() {
  return (
    <footer className="mt-16 print:hidden text-white">
      {/* Top Signature Brand Gradient Accent Strip */}
      <div className="h-1.5 w-full bg-linear-to-r from-blue-500 via-cyan-400 to-amber-400" />

      {/* Main Footer Section: Rich Royal Blue -> Deep Indigo -> Slate Brand Gradient */}
      <div className="relative overflow-hidden bg-linear-to-br from-[#0c1e4a] via-[#132968] to-[#0b2545] dark:from-[#060f26] dark:via-[#0d1f4d] dark:to-[#07182e] border-t border-cyan-400/20">
        {/* Subtle Ambient Brand Light Orbs */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-20 w-72 h-72 rounded-full bg-cyan-500/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 right-0 w-80 h-80 rounded-full bg-amber-400/10 blur-3xl"
        />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          {/* Column 1: Brand Identity & Social Media */}
          <div className="lg:col-span-5 space-y-5">
            <Link to="/" className="inline-block hover:opacity-95 transition">
              <BrandLogo size="md" inverted />
            </Link>

            <p className="text-sm text-blue-100/85 leading-relaxed max-w-md">
              Interactive coding and technology academy offering hands-on courses in HTML &amp; CSS,
              JavaScript, React, Python, Mobile App Development, and AI &amp; Machine Learning with
              QR-verified graduation certificates.
            </p>

            {/* Social Media Icons */}
            <div className="pt-1 space-y-2.5">
              <p className="text-xs font-extrabold uppercase tracking-widest text-amber-300">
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
                      className={`inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/10 backdrop-blur-xs border border-cyan-300/25 text-cyan-200 shadow-md hover:-translate-y-1 transition-all duration-200 ${item.hoverClass}`}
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
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-amber-300">
              Platform
            </h3>
            <ul className="space-y-2.5 text-sm">
              {QUICK_LINKS.map((link) => {
                const Icon = link.icon;
                return (
                  <li key={link.to}>
                    <Link
                      to={link.to}
                      className="group inline-flex items-center gap-2.5 text-blue-100/90 hover:text-white transition"
                    >
                      <span className="w-7 h-7 rounded-lg bg-white/10 border border-white/10 group-hover:bg-cyan-400/20 group-hover:border-cyan-300/40 flex items-center justify-center transition">
                        <Icon className={`w-3.5 h-3.5 ${link.iconColor}`} />
                      </span>
                      <span className="font-medium">{link.label}</span>
                      <ArrowUpRight className="w-3.5 h-3.5 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 text-amber-300 transition-all" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Column 3: Contact Info with Icons */}
          <div className="lg:col-span-4 space-y-4">
            <h3 className="text-xs font-extrabold uppercase tracking-widest text-amber-300">
              Contact Us
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <a
                  href="mailto:info@abeducation.com"
                  className="group flex items-start gap-3 p-2.5 -mx-2.5 rounded-xl hover:bg-white/10 transition"
                >
                  <span className="w-9 h-9 rounded-xl bg-blue-500/25 border border-blue-400/35 text-cyan-300 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                    <Mail className="w-4 h-4" />
                  </span>
                  <span className="pt-0.5 min-w-0">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-cyan-300/90">
                      Email
                    </span>
                    <span className="font-semibold text-white group-hover:text-amber-200 transition break-all">
                      info@abeducation.com
                    </span>
                  </span>
                </a>
              </li>

              <li>
                <a
                  href="tel:+251911000000"
                  className="group flex items-start gap-3 p-2.5 -mx-2.5 rounded-xl hover:bg-white/10 transition"
                >
                  <span className="w-9 h-9 rounded-xl bg-cyan-500/25 border border-cyan-400/35 text-cyan-200 flex items-center justify-center shrink-0 group-hover:scale-105 transition">
                    <Phone className="w-4 h-4" />
                  </span>
                  <span className="pt-0.5">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-cyan-300/90">
                      Phone
                    </span>
                    <span className="font-semibold text-white group-hover:text-amber-200 transition">
                      +251 911 000 000
                    </span>
                  </span>
                </a>
              </li>

              <li className="flex items-start gap-3 p-2.5 -mx-2.5 rounded-xl">
                <span className="w-9 h-9 rounded-xl bg-amber-400/20 border border-amber-300/35 text-amber-300 flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </span>
                <span className="pt-0.5">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-amber-300/90">
                    Address
                  </span>
                  <span className="font-semibold text-white">Bahir Dar, Ethiopia</span>
                </span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Distinct Darker Bottom Copyright Bar */}
      <div className="bg-[#030a1c] text-blue-100/90 border-t border-amber-400/25">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs">
          <p className="font-semibold tracking-wide text-center sm:text-left">
            &copy; 2026 <span className="text-amber-300 font-extrabold">AB Education plc.</span> All
            rights reserved.
          </p>
          <p className="text-cyan-200/80 font-medium">
            Learn to Code by Building • Interactive E-Learning Platform
          </p>
        </div>
      </div>
    </footer>
  );
}