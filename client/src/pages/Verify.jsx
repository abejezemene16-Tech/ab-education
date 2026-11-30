import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { QRCodeSVG } from 'qrcode.react';
import {
  ShieldCheck,
  Search,
  Printer,
  Copy,
  Check,
  Award,
  AlertCircle,
  Calendar,
  BookOpen,
  GraduationCap,
} from 'lucide-react';
import api from '../api/axios';

const CEO_NAME = 'Abeje Zemene';
const CEO_TITLE = 'Founder & CEO, AB Education';

function CornerOrnament({ position }) {
  const positionClasses = {
    'top-left': 'top-2.5 left-2.5',
    'top-right': 'top-2.5 right-2.5 -scale-x-100',
    'bottom-left': 'bottom-2.5 left-2.5 -scale-y-100',
    'bottom-right': 'bottom-2.5 right-2.5 -scale-x-100 -scale-y-100',
  };

  return (
    <svg
      viewBox="0 0 80 80"
      aria-hidden="true"
      className={`pointer-events-none absolute w-14 h-14 sm:w-18 sm:h-18 print:w-14 print:h-14 ${positionClasses[position]}`}
    >
      <path
        d="M4 76 L4 14 Q4 4 14 4 L76 4"
        fill="none"
        stroke="#1d4ed8"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M12 66 L12 20 Q12 12 20 12 L66 12"
        fill="none"
        stroke="#d97706"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M12 28 C20 28 28 20 28 12"
        fill="none"
        stroke="#0284c7"
        strokeWidth="1.8"
      />
      <circle cx="19" cy="19" r="3.2" fill="#f59e0b" />
      <circle cx="34" cy="12" r="2" fill="#1d4ed8" />
      <circle cx="12" cy="34" r="2" fill="#1d4ed8" />
    </svg>
  );
}

function CeoSignatureSvg() {
  return (
    <svg
      viewBox="0 0 220 64"
      aria-hidden="true"
      className="w-36 sm:w-44 print:w-36 h-11 sm:h-12 print:h-10 mx-auto"
    >
      <path
        d="M16 46 C26 14, 38 10, 44 44 C48 22, 60 18, 66 36 C71 26, 82 22, 86 36 C92 16, 102 14, 106 38 C114 26, 126 24, 134 36 C142 20, 152 22, 158 34 C168 28, 178 26, 194 28"
        fill="none"
        stroke="#1e3a8a"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22 36 C48 28, 72 30, 96 34"
        fill="none"
        stroke="#1e3a8a"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M28 53 C78 46, 140 44, 204 47"
        fill="none"
        stroke="#0284c7"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.85"
      />
    </svg>
  );
}

function InstructorSignatureSvg() {
  return (
    <svg
      viewBox="0 0 210 64"
      aria-hidden="true"
      className="w-36 sm:w-40 print:w-36 h-11 sm:h-12 print:h-10 mx-auto"
    >
      <path
        d="M20 42 C32 18, 44 16, 52 40 C60 24, 72 20, 82 36 C92 22, 104 26, 114 36 C126 18, 138 22, 148 35 C160 28, 174 30, 190 28"
        fill="none"
        stroke="#1e293b"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M36 50 C88 45, 138 44, 186 46"
        fill="none"
        stroke="#1e293b"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.7"
      />
    </svg>
  );
}

function OfficialSealStamp() {
  return (
    <div className="relative inline-flex items-center justify-center -rotate-6 select-none">
      <svg
        viewBox="0 0 180 180"
        aria-label="AB Education Official Seal"
        className="w-28 h-28 sm:w-32 sm:h-32 print:w-24 print:h-24 drop-shadow-xs"
      >
        <defs>
          <linearGradient id="sealGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f59e0b" />
            <stop offset="50%" stopColor="#d97706" />
            <stop offset="100%" stopColor="#b45309" />
          </linearGradient>
          <linearGradient id="sealBlueGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1d4ed8" />
            <stop offset="55%" stopColor="#3730a3" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
          <path
            id="sealTopArc"
            d="M 28,90 A 62,62 0 1,1 152,90"
            fill="none"
          />
          <path
            id="sealBottomArc"
            d="M 152,90 A 62,62 0 1,1 28,90"
            fill="none"
          />
        </defs>

        <circle
          cx="90"
          cy="90"
          r="84"
          fill="#fefce8"
          fillOpacity="0.85"
          stroke="url(#sealGoldGrad)"
          strokeWidth="3.5"
          strokeDasharray="6 3"
        />
        <circle
          cx="90"
          cy="90"
          r="77"
          fill="none"
          stroke="url(#sealBlueGrad)"
          strokeWidth="3"
        />
        <circle
          cx="90"
          cy="90"
          r="50"
          fill="url(#sealBlueGrad)"
          stroke="url(#sealGoldGrad)"
          strokeWidth="2.5"
        />
        <circle
          cx="90"
          cy="90"
          r="44"
          fill="none"
          stroke="#fde68a"
          strokeWidth="1"
          strokeDasharray="3 2"
        />

        <text
          fill="#1e3a8a"
          fontSize="11.5"
          fontWeight="800"
          letterSpacing="2.2"
        >
          <textPath href="#sealTopArc" startOffset="50%" textAnchor="middle">
            ★ AB EDUCATION ★
          </textPath>
        </text>
        <text
          fill="#b45309"
          fontSize="9.5"
          fontWeight="800"
          letterSpacing="1.8"
        >
          <textPath href="#sealBottomArc" startOffset="50%" textAnchor="middle">
            OFFICIAL SEAL • VERIFIED
          </textPath>
        </text>

        <text
          x="90"
          y="78"
          textAnchor="middle"
          fill="#fde047"
          fontSize="11"
          fontWeight="700"
        >
          ★ ★ ★
        </text>
        <text
          x="90"
          y="102"
          textAnchor="middle"
          fill="#ffffff"
          fontSize="26"
          fontWeight="900"
          fontFamily="Georgia, serif"
          letterSpacing="1"
        >
          AB
        </text>
        <text
          x="90"
          y="117"
          textAnchor="middle"
          fill="#bae6fd"
          fontSize="7.5"
          fontWeight="800"
          letterSpacing="1.6"
        >
          ACADEMY
        </text>
      </svg>
    </div>
  );
}

export default function Verify() {
  const { code } = useParams();
  const navigate = useNavigate();

  const [searchInput, setSearchInput] = useState(code || '');
  const [fetchedCode, setFetchedCode] = useState(null);
  const [certificate, setCertificate] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const isLoading = Boolean(code) && fetchedCode !== code;

  useEffect(() => {
    if (!code) return;
    let isMounted = true;

    const verifyCode = async () => {
      try {
        const res = await api.get(`/certificates/verify/${encodeURIComponent(code.trim())}`);
        if (!isMounted) return;
        setCertificate(res.data.certificate || null);
        setErrorMessage('');
      } catch (err) {
        if (!isMounted) return;
        setCertificate(null);
        setErrorMessage(
          err.response?.data?.message || 'No valid certificate found for this verification code.'
        );
      } finally {
        if (isMounted) setFetchedCode(code);
      }
    };

    verifyCode();

    return () => {
      isMounted = false;
    };
  }, [code]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const cleaned = searchInput.trim().toUpperCase();
    if (!cleaned) return;
    navigate(`/verify/${encodeURIComponent(cleaned)}`);
  };

  const verifyUrl = certificate
    ? `${window.location.origin}/verify/${certificate.certificate_code}`
    : '';

  const handleCopyLink = async () => {
    if (!verifyUrl) return;
    try {
      await navigator.clipboard.writeText(verifyUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const showResult = Boolean(code) && !isLoading;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 print:max-w-none print:w-full print:p-0 print:m-0 print:space-y-0">
      {/* Search & Header Section (በ Print / PDF ጊዜ ይደበቃል) */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8 space-y-5 print:hidden interactive-panel">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wide text-blue-600 dark:text-cyan-400">
              Official Credential Verification
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
              Verify AB Education Certificate
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Enter a unique certificate ID (e.g.{' '}
              <code className="font-mono">AB-2026-XXXXXXXX</code>) or scan the QR code on a
              certificate to confirm its authenticity.
            </p>
          </div>
        </div>

        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              required
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Enter certificate code (e.g. AB-2026-A1B2C3D4)"
              className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-xl text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-blue-600"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm px-6 py-2.5 rounded-xl shadow-sm transition cursor-pointer shrink-0"
          >
            <ShieldCheck className="w-4 h-4" />
            Verify Code
          </button>
        </form>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center text-sm text-slate-500 print:hidden">
          Verifying certificate authenticity...
        </div>
      )}

      {/* Not Found / Invalid Code */}
      {showResult && !certificate && (
        <div className="bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 rounded-2xl p-8 text-center space-y-3 print:hidden">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-rose-100 dark:bg-rose-900/50 text-rose-600 dark:text-rose-400">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-bold text-rose-900 dark:text-rose-200">
            Certificate Not Found
          </h2>
          <p className="text-sm text-rose-700 dark:text-rose-300 max-w-md mx-auto">
            {errorMessage}
          </p>
        </div>
      )}

      {/* Valid Graduation Certificate View + Printable A4 Landscape Diploma */}
      {showResult && certificate && (
        <div className="space-y-5 print:space-y-0">
          {/* Verified Status & Print/Download PDF Actions (በ Print ጊዜ ይደበቃል) */}
          <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
            <div className="flex items-center gap-2.5 text-emerald-800 dark:text-emerald-200">
              <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div>
                <p className="text-sm font-bold">Authentic AB Education Graduation Certificate</p>
                <p className="text-xs text-emerald-700 dark:text-emerald-300">
                  Tip: Choose <strong>Save as PDF</strong> (Landscape) + enable{' '}
                  <strong>Background graphics</strong> for crisp full-color export.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleCopyLink}
                className="inline-flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-emerald-800 dark:text-emerald-200 text-xs font-semibold px-3.5 py-2 rounded-xl transition cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Link Copied!' : 'Copy Verify Link'}
              </button>
              <button
                type="button"
                onClick={handlePrint}
                className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md shadow-blue-600/25 transition cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Download / Save as PDF
              </button>
            </div>
          </div>

          {/* ==========================================
              OFFICIAL GRADUATION DIPLOMA SHEET (Exact A4 Landscape Frame)
              ========================================== */}
          <div className="certificate-print-wrapper">
            <div className="certificate-print-sheet relative rounded-2xl p-2 sm:p-3 bg-linear-to-br from-blue-900 via-indigo-800 to-cyan-700 shadow-2xl print:rounded-none print:p-2.5 print:flex print:flex-col">
              {/* Inner Gold Metallic Frame */}
              <div className="rounded-xl p-1 sm:p-1.5 bg-linear-to-r from-amber-500 via-yellow-300 to-amber-500 print:rounded-none print:flex-1 print:flex print:flex-col">
                {/* Diploma Ivory Paper Surface */}
                <div className="relative overflow-hidden rounded-lg bg-[#fffdf8] dark:bg-[#fffdf8] border-2 border-blue-900/80 dark:border-blue-900/80 px-6 py-8 sm:px-12 sm:py-10 print:rounded-none print:px-9 print:py-6 print:flex-1 print:flex print:flex-col print:justify-between">
                  {/* 4 Ornamental Academic Corner Flourishes */}
                  <CornerOrnament position="top-left" />
                  <CornerOrnament position="top-right" />
                  <CornerOrnament position="bottom-left" />
                  <CornerOrnament position="bottom-right" />

                  {/* Subtle Royal Blue & Gold Top/Bottom Hairline Accents */}
                  <div className="pointer-events-none absolute top-0 inset-x-12 h-1 bg-linear-to-r from-transparent via-blue-600 to-transparent opacity-60" />
                  <div className="pointer-events-none absolute bottom-0 inset-x-12 h-1 bg-linear-to-r from-transparent via-amber-500 to-transparent opacity-70" />

                  {/* Faint Center Academy Watermark */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center opacity-[0.045] select-none"
                  >
                    <img
                      src="/logo.png"
                      alt=""
                      className="w-72 h-72 sm:w-88 sm:h-88 print:w-72 print:h-72 object-contain rounded-full"
                    />
                  </div>

                  {/* Foreground Certificate Content */}
                  <div className="relative z-10 text-center space-y-5 sm:space-y-6 print:space-y-0 print:flex-1 print:flex print:flex-col print:justify-between">
                    {/* Top Branding: Official AB Education Logo & Academy Title */}
                    <div className="flex flex-col items-center gap-1.5">
                      <div className="w-16 h-16 sm:w-18 sm:h-18 print:w-14 print:h-14 rounded-full p-1 bg-linear-to-tr from-blue-700 via-cyan-400 to-amber-400 shadow-md">
                        <img
                          src="/logo.png"
                          alt="AB Education Official Logo"
                          className="w-full h-full rounded-full object-cover bg-slate-950"
                        />
                      </div>

                      <div>
                        <p className="text-lg sm:text-xl print:text-lg font-black tracking-[0.18em] uppercase text-blue-950 dark:text-blue-950">
                          <span className="text-blue-700 dark:text-blue-700">AB</span> EDUCATION
                        </p>
                        <p className="text-[10px] sm:text-xs print:text-[10px] font-bold uppercase tracking-[0.26em] text-slate-500 dark:text-slate-500">
                          Interactive Technology &amp; Programming Academy
                        </p>
                      </div>

                      {/* Prestigious Diploma Ribbon Badge */}
                      <div className="inline-flex items-center gap-2 px-5 py-1.5 print:py-1 rounded-full bg-linear-to-r from-blue-900 via-indigo-800 to-blue-900 text-amber-300 border border-amber-400/70 shadow-xs mt-1">
                        <GraduationCap className="w-4 h-4 text-amber-300" />
                        <span className="text-[11px] sm:text-xs print:text-[11px] font-extrabold uppercase tracking-[0.22em]">
                          Certificate of Graduation &amp; Completion
                        </span>
                        <Award className="w-4 h-4 text-amber-300" />
                      </div>
                    </div>

                    {/* Recipient & Course Honors */}
                    <div className="space-y-2.5 sm:space-y-3 print:space-y-2 py-1">
                      <p
                        className="text-xs sm:text-sm italic tracking-wider text-slate-600 dark:text-slate-600"
                        style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                      >
                        This official diploma is proudly awarded to
                      </p>

                      <div className="inline-block px-6 pb-1.5 border-b-2 border-amber-500/80">
                        <h2
                          className="text-3xl sm:text-5xl print:text-4xl font-bold text-slate-900 dark:text-slate-900 tracking-tight"
                          style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                        >
                          {certificate.student_name}
                        </h2>
                      </div>

                      <p className="text-xs sm:text-sm print:text-xs text-slate-700 dark:text-slate-700 max-w-2xl mx-auto leading-relaxed pt-1">
                        in recognition of successfully completing all structured curriculum modules,
                        practical coding laboratory exercises, and graded examinations in
                      </p>

                      <h3
                        className="text-xl sm:text-3xl print:text-2xl font-extrabold text-blue-800 dark:text-blue-800 tracking-tight"
                        style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
                      >
                        {certificate.course_title}
                      </h3>

                      {/* Metadata Pills: Category, Difficulty & Date */}
                      <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1 text-[11px] sm:text-xs print:text-[11px] font-semibold">
                        <span className="inline-flex items-center gap-1 bg-blue-50 dark:bg-blue-50 text-blue-800 dark:text-blue-800 border border-blue-200 dark:border-blue-200 px-3 py-1 rounded-full">
                          <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                          {certificate.category_name}
                        </span>
                        <span className="bg-amber-50 dark:bg-amber-50 text-amber-800 dark:text-amber-800 border border-amber-300 dark:border-amber-300 px-3 py-1 rounded-full">
                          {certificate.difficulty} Honors Track
                        </span>
                        <span className="inline-flex items-center gap-1 bg-slate-100 dark:bg-slate-100 text-slate-700 dark:text-slate-700 border border-slate-200 dark:border-slate-200 px-3 py-1 rounded-full">
                          <Calendar className="w-3.5 h-3.5 text-slate-500" />
                          {new Date(certificate.issued_at).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </span>
                      </div>
                    </div>

                    {/* Official Signatures, Organization Stamp (ማህተም) & QR Verification Footer */}
                    <div className="border-t border-amber-300/70 pt-5 print:pt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 print:grid-cols-4 gap-5 print:gap-3 items-center">
                      {/* 1. CEO Signature */}
                      <div className="text-center space-y-1">
                        <CeoSignatureSvg />
                        <div className="h-px w-36 max-w-full bg-blue-900/40 mx-auto" />
                        <p className="text-sm print:text-xs font-extrabold text-slate-900 dark:text-slate-900">
                          {CEO_NAME}
                        </p>
                        <p className="text-[10px] print:text-[9px] font-bold uppercase tracking-wider text-blue-700 dark:text-blue-700">
                          {CEO_TITLE}
                        </p>
                      </div>

                      {/* 2. Official AB Education Organization Stamp / Seal */}
                      <div className="flex flex-col items-center justify-center">
                        <OfficialSealStamp />
                      </div>

                      {/* 3. Course Instructor Signature */}
                      <div className="text-center space-y-1">
                        <InstructorSignatureSvg />
                        <div className="h-px w-36 max-w-full bg-slate-400/70 mx-auto" />
                        <p className="text-sm print:text-xs font-extrabold text-slate-900 dark:text-slate-900">
                          {certificate.instructor_name}
                        </p>
                        <p className="text-[10px] print:text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-500">
                          Lead Course Instructor
                        </p>
                      </div>

                      {/* 4. Official QR Verification Code & ID */}
                      <div className="flex flex-col items-center justify-center gap-1">
                        <div className="p-1.5 bg-white dark:bg-white border-2 border-blue-900/20 rounded-xl shadow-xs">
                          <QRCodeSVG value={verifyUrl} size={74} level="M" />
                        </div>
                        <p className="text-[10px] print:text-[9px] font-mono font-extrabold text-blue-800 dark:text-blue-800 bg-blue-50 dark:bg-blue-50 border border-blue-200 dark:border-blue-200 px-2 py-0.5 rounded-md">
                          {certificate.certificate_code}
                        </p>
                        <span className="text-[9px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-500">
                          Scan QR to Verify
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center print:hidden">
            <Link
              to={`/courses/${certificate.course_id}`}
              className="text-xs font-semibold text-blue-600 dark:text-cyan-400 hover:underline"
            >
              View Course Details →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}