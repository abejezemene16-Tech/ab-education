import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Lock,
  AlertCircle,
  CheckCircle2,
  UserPlus,
  Eye,
  EyeOff,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';
import GoogleAuthButton from '../components/GoogleAuthButton';

function getPasswordChecks(value) {
  return [
    { id: 'length', label: 'At least 8 characters', valid: value.length >= 8 },
    { id: 'upper', label: 'One uppercase letter (A–Z)', valid: /[A-Z]/.test(value) },
    { id: 'lower', label: 'One lowercase letter (a–z)', valid: /[a-z]/.test(value) },
    { id: 'number', label: 'One number (0–9)', valid: /[0-9]/.test(value) },
    { id: 'special', label: 'One special character (!@#$...)', valid: /[^A-Za-z0-9]/.test(value) },
  ];
}

export default function Register() {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('student');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // የኢሜይል 6-Digit OTP Verification ደረጃ
  const [pendingEmail, setPendingEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [resending, setResending] = useState(false);

  const { register, googleLogin, verifyEmail, resendVerification } = useAuth();
  const navigate = useNavigate();

  const passwordChecks = getPasswordChecks(password);
  const passedCount = passwordChecks.filter((c) => c.valid).length;
  const isPasswordStrong = passedCount === passwordChecks.length;

  const redirectByRole = (account) => {
    if (account.role === 'admin') navigate('/dashboard/admin');
    else if (account.role === 'instructor') navigate('/dashboard/instructor');
    else navigate('/dashboard/student');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    if (!isPasswordStrong) {
      setError(
        'Please create a strong password with at least 8 characters, including uppercase, lowercase, a number, and a special character.'
      );
      return;
    }

    setSubmitting(true);
    try {
      const data = await register(fullName, email, password, role);
      if (data.requiresVerification) {
        setPendingEmail(data.email || email);
        setNotice(data.message);
      } else if (data.user) {
        redirectByRole(data.user);
      }
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.errors?.[0]?.msg ||
        'Registration failed. Please try again.';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleCredential = async (credential) => {
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      const account = await googleLogin(credential, role);
      redirectByRole(account);
    } catch (err) {
      setError(err.response?.data?.message || 'Google Sign-Up failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      const verifiedUser = await verifyEmail(pendingEmail, otpCode);
      redirectByRole(verifiedUser);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid or expired verification code.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendCode = async () => {
    setError('');
    setNotice('');
    setResending(true);
    try {
      const data = await resendVerification(pendingEmail);
      setNotice(data.message || 'A new verification code has been sent to your email.');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not resend verification code.');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs overflow-hidden">
        <div className="h-1.5 w-full bg-yellow-400" />
        <div className="p-8">
          <div className="text-center mb-6">
            <Link to="/" className="inline-block mb-3 hover:opacity-95 transition">
              <BrandLogo size="lg" showText={false} />
            </Link>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {pendingEmail ? 'Verify your email' : 'Create your account'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              {pendingEmail
                ? `We sent a 6-digit verification code to ${pendingEmail}`
                : 'Start building interactive coding skills today'}
            </p>
          </div>

          {error && (
            <div className="mb-4 flex items-center gap-2 text-sm text-slate-900 dark:text-yellow-200 bg-yellow-50 dark:bg-yellow-400/15 border border-yellow-400 px-4 py-3 rounded-xl">
              <AlertCircle className="w-4 h-4 shrink-0 text-yellow-600 dark:text-yellow-400" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div className="mb-4 flex items-center gap-2 text-sm text-blue-800 dark:text-blue-200 bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 px-4 py-3 rounded-xl">
              <CheckCircle2 className="w-4 h-4 shrink-0 text-blue-600 dark:text-yellow-400" />
              <span>{notice}</span>
            </div>
          )}

          {pendingEmail ? (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                  6-Digit Verification Code
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                  className="w-full px-4 py-3 text-center text-xl font-mono font-bold tracking-[0.4em] border border-slate-300 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || otpCode.length !== 6}
                className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl transition cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                {submitting ? 'Verifying...' : 'Verify Email & Continue'}
              </button>

              <div className="flex items-center justify-between pt-2 text-xs">
                <button
                  type="button"
                  disabled={resending}
                  onClick={handleResendCode}
                  className="inline-flex items-center gap-1.5 font-semibold text-blue-600 dark:text-yellow-400 hover:underline cursor-pointer disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${resending ? 'animate-spin' : ''}`} />
                  {resending ? 'Sending...' : 'Resend Code'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPendingEmail('');
                    setOtpCode('');
                    setError('');
                    setNotice('');
                  }}
                  className="font-semibold text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                >
                  Use another email
                </button>
              </div>
            </form>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Role Selector */}
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                    I want to join as
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setRole('student')}
                      className={`py-2.5 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                        role === 'student'
                          ? 'bg-blue-50 dark:bg-blue-950 border-blue-600 dark:border-yellow-400 text-blue-700 dark:text-yellow-300'
                          : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      Student
                    </button>
                    <button
                      type="button"
                      onClick={() => setRole('instructor')}
                      className={`py-2.5 rounded-xl text-sm font-semibold border transition cursor-pointer ${
                        role === 'instructor'
                          ? 'bg-blue-50 dark:bg-blue-950 border-blue-600 dark:border-yellow-400 text-blue-700 dark:text-yellow-300'
                          : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50'
                      }`}
                    >
                      Instructor
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Abeje Zemene"
                      className="w-full pl-10 pr-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                    Email address (must be a real, active email)
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@gmail.com"
                      className="w-full pl-10 pr-4 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                    Strong Password (min. 8 characters)
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="e.g. AbEdu@2026"
                      className="w-full pl-10 pr-10 py-2.5 border border-slate-300 dark:border-slate-700 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>

                  {/* Strong Password Live Notification & Checklist */}
                  <div className="mt-2.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2">
                    <div className="flex items-center justify-between text-xs font-semibold">
                      <span className="text-slate-700 dark:text-slate-200">
                        Password Requirements
                      </span>
                      <span
                        className={
                          isPasswordStrong
                            ? 'text-blue-600 dark:text-yellow-400'
                            : 'text-yellow-700 dark:text-yellow-300'
                        }
                      >
                        {passedCount} / {passwordChecks.length} met
                      </span>
                    </div>

                    {/* Flat Progress Bar (Blue / Yellow) */}
                    <div className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-200 ${
                          isPasswordStrong ? 'bg-blue-600' : 'bg-yellow-400'
                        }`}
                        style={{ width: `${(passedCount / passwordChecks.length) * 100}%` }}
                      />
                    </div>

                    <ul className="space-y-1">
                      {passwordChecks.map((rule) => (
                        <li
                          key={rule.id}
                          className={`flex items-center gap-1.5 text-xs ${
                            rule.valid
                              ? 'text-blue-700 dark:text-blue-300 font-semibold'
                              : 'text-slate-500 dark:text-slate-400'
                          }`}
                        >
                          <CheckCircle2
                            className={`w-3.5 h-3.5 shrink-0 ${
                              rule.valid
                                ? 'text-blue-600 dark:text-yellow-400'
                                : 'text-slate-300 dark:text-slate-600'
                            }`}
                          />
                          <span>{rule.label}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl transition cursor-pointer"
                >
                  <UserPlus className="w-4 h-4" />
                  {submitting ? 'Sending verification code...' : 'Create Account'}
                </button>
              </form>

              {/* Divider */}
              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200 dark:border-slate-800" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white dark:bg-slate-900 px-3 font-semibold text-slate-500">
                    Or sign up instantly with
                  </span>
                </div>
              </div>

              {/* Optional Sign up with Google */}
              <GoogleAuthButton
                mode="signup"
                disabled={submitting}
                onCredential={handleGoogleCredential}
                onError={(msg) => setError(msg)}
              />
            </>
          )}

          <p className="text-center text-sm text-slate-600 dark:text-slate-300 mt-6">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold text-blue-600 dark:text-yellow-400 hover:underline"
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}