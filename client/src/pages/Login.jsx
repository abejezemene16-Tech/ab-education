import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  AlertCircle,
  CheckCircle2,
  LogIn,
  Eye,
  EyeOff,
  ShieldCheck,
  RefreshCw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import BrandLogo from '../components/BrandLogo';
import GoogleAuthButton from '../components/GoogleAuthButton';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // ኢሜይሉ ገና ካልተረጋገጠ OTP መሙያ ሁኔታ
  const [pendingEmail, setPendingEmail] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [resending, setResending] = useState(false);

  const { login, googleLogin, verifyEmail, resendVerification } = useAuth();
  const navigate = useNavigate();

  const redirectByRole = (loggedInUser) => {
    if (loggedInUser.role === 'admin') navigate('/dashboard/admin');
    else if (loggedInUser.role === 'instructor') navigate('/dashboard/instructor');
    else navigate('/dashboard/student');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setSubmitting(true);

    try {
      const loggedInUser = await login(email, password);
      redirectByRole(loggedInUser);
    } catch (err) {
      if (err.response?.data?.requiresVerification) {
        setPendingEmail(err.response.data.email || email);
        setNotice('Your email is not verified yet. Enter your 6-digit code or click Resend Code.');
      } else {
        const msg =
          err.response?.data?.message ||
          err.response?.data?.errors?.[0]?.msg ||
          'Login failed. Please check your credentials.';
        setError(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleCredential = async (credential) => {
    setError('');
    setNotice('');
    setSubmitting(true);
    try {
      const loggedInUser = await googleLogin(credential, 'student');
      redirectByRole(loggedInUser);
    } catch (err) {
      setError(err.response?.data?.message || 'Google Sign-In failed. Please try again.');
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
              {pendingEmail ? 'Verify your email' : 'Welcome back'}
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              {pendingEmail
                ? `Enter the 6-digit code sent to ${pendingEmail}`
                : 'Sign in to continue learning on AB Education'}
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
                {submitting ? 'Verifying...' : 'Verify & Sign In'}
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
                  Back to Sign In
                </button>
              </div>
            </form>
          ) : (
            <>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                    Email address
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
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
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
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl transition cursor-pointer"
                >
                  <LogIn className="w-4 h-4" />
                  {submitting ? 'Signing in...' : 'Sign In'}
                </button>
              </form>

              {/* Divider */}
              <div className="relative my-5">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-slate-200 dark:border-slate-800" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-white dark:bg-slate-900 px-3 font-semibold text-slate-500">
                    Or continue with
                  </span>
                </div>
              </div>

              {/* Optional Sign in with Google */}
              <GoogleAuthButton
                mode="signin"
                disabled={submitting}
                onCredential={handleGoogleCredential}
                onError={(msg) => setError(msg)}
              />
            </>
          )}

          <p className="text-center text-sm text-slate-600 dark:text-slate-300 mt-6">
            Don&apos;t have an account?{' '}
            <Link
              to="/register"
              className="font-semibold text-blue-600 dark:text-yellow-400 hover:underline"
            >
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}