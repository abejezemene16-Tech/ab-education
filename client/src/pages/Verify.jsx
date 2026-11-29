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
  UserCheck,
} from 'lucide-react';
import api from '../api/axios';
import BrandLogo from '../components/BrandLogo';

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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 print:max-w-none print:p-0 print:m-0">
      {/* Search & Header Section (በ Print ጊዜ ይደበቃል) */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8 space-y-5 print:hidden">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-cyan-400 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs font-semibold uppercase tracking-wide text-blue-600 dark:text-cyan-400">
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

      {/* Valid Certificate View + Printable Layout */}
      {showResult && certificate && (
        <div className="space-y-5">
          {/* Verified Status & Print/Copy Actions (በ Print ጊዜ ይደበቃል) */}
          <div className="bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-2xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
            <div className="flex items-center gap-2.5 text-emerald-800 dark:text-emerald-200">
              <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <div>
                <p className="text-sm font-bold">Authentic AB Education Certificate</p>
                <p className="text-xs text-emerald-700 dark:text-emerald-300">
                  Verified record for ID{' '}
                  <strong className="font-mono">{certificate.certificate_code}</strong>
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
                className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2 rounded-xl shadow-sm transition cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                Print / Save as PDF
              </button>
            </div>
          </div>

          {/* Official Certificate Document */}
          <div className="bg-white border-8 border-double border-blue-900 dark:border-blue-500 rounded-2xl shadow-lg p-8 sm:p-12 relative overflow-hidden print:border-blue-900 print:shadow-none print:rounded-none">
            {/* Subtle Corner Accents */}
            <div className="absolute top-0 left-0 w-24 h-24 bg-blue-600/10 rounded-br-full pointer-events-none" />
            <div className="absolute bottom-0 right-0 w-24 h-24 bg-amber-500/10 rounded-tl-full pointer-events-none" />

            <div className="relative space-y-8 text-center">
              {/* Platform Branding */}
              <div className="flex flex-col items-center gap-3">
                <BrandLogo size="lg" centered />
                <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.2em] text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/40 border border-amber-200 dark:border-amber-700 px-4 py-1 rounded-full print:bg-amber-50 print:text-amber-700 print:border-amber-200">
                  <Award className="w-3.5 h-3.5" />
                  Certificate of Completion
                </span>
              </div>

              {/* Recipient & Course */}
              <div className="space-y-3 py-2">
                <p className="text-sm uppercase tracking-widest text-slate-500 font-medium">
                  This certifies that
                </p>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
                  {certificate.student_name}
                </h2>
                <p className="text-sm text-slate-600 max-w-xl mx-auto">
                  has successfully completed all lessons and graded assessments for the course
                </p>
                <h3 className="text-2xl sm:text-3xl font-bold text-blue-700 dark:text-cyan-400 print:text-blue-700 pt-1">
                  {certificate.course_title}
                </h3>
                <div className="flex flex-wrap items-center justify-center gap-3 pt-1 text-xs font-semibold text-slate-600">
                  <span className="inline-flex items-center gap-1 bg-slate-100 px-3 py-1 rounded-full">
                    <BookOpen className="w-3.5 h-3.5 text-blue-600 dark:text-cyan-400" />
                    {certificate.category_name}
                  </span>
                  <span className="bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 px-3 py-1 rounded-full print:bg-amber-100 print:text-amber-800">
                    {certificate.difficulty} Level
                  </span>
                </div>
              </div>

              {/* Footer: Instructor, Date, Code & QR */}
              <div className="border-t border-slate-200 pt-6 grid sm:grid-cols-3 gap-6 items-center text-left">
                <div className="space-y-1 text-center sm:text-left">
                  <p className="text-xs uppercase tracking-wide text-slate-400 font-semibold">
                    Course Instructor
                  </p>
                  <p className="text-base font-bold text-slate-900 inline-flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-blue-600 dark:text-cyan-400" />
                    {certificate.instructor_name}
                  </p>
                  <div className="h-px w-36 bg-slate-300 mx-auto sm:mx-0 mt-1" />
                </div>

                <div className="space-y-1.5 text-center">
                  <p className="text-xs uppercase tracking-wide text-slate-400 font-semibold">
                    Issued Date &amp; ID
                  </p>
                  <p className="text-sm font-semibold text-slate-800 inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-slate-500" />
                    {new Date(certificate.issued_at).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                  <p className="text-xs font-mono font-bold text-blue-700 dark:text-cyan-300 bg-blue-50 dark:bg-blue-950/60 px-3 py-1 rounded-lg inline-block print:bg-blue-50 print:text-blue-700">
                    {certificate.certificate_code}
                  </p>
                </div>

                <div className="flex flex-col items-center sm:items-end gap-1.5">
                  <div className="p-2 bg-white dark:bg-white border border-slate-200 rounded-xl shadow-xs">
                    <QRCodeSVG value={verifyUrl} size={88} level="M" />
                  </div>
                  <span className="text-[10px] font-medium text-slate-500">
                    Scan QR to Verify
                  </span>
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