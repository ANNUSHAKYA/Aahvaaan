'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Link, useNavigate, useSearchParams } from '../lib/router-compat';
import { motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Mail, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthIllustration from '../components/auth/AuthIllustration';
import { trackEvent } from '@/lib/analytics/track';

export default function Signup() {
  const { user, loading: authLoading, signInWithGoogle, signInWithOtp } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const rawNext = searchParams?.get('next') || searchParams?.get('from') || '/dashboard';
  const nextDestination = rawNext.startsWith('/') && !rawNext.startsWith('//') ? rawNext : '/dashboard';
  const loginHref =
    rawNext && rawNext !== '/dashboard'
      ? `/login?next=${encodeURIComponent(nextDestination)}`
      : '/login';

  const [email, setEmail] = useState('');
  const [agree, setAgree] = useState(true);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const queryErr = searchParams?.get('error_description') || searchParams?.get('error');
    if (queryErr) setError(queryErr);
  }, [searchParams]);

  useEffect(() => {
    if (!authLoading && user) {
      navigate(nextDestination, { replace: true });
    }
  }, [authLoading, user, nextDestination, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError('Please enter your email address.');
      return;
    }
    if (!agree) {
      setError('Please agree to the Terms of Service & Privacy Policy.');
      return;
    }

    setLoading(true);

    try {
      await signInWithOtp(email.trim(), nextDestination);
      trackEvent('signup_completed', { method: 'magic_link' });
      setSuccess(true);
    } catch (err) {
      console.error('Signup error:', err);
      setError(err.message || 'Could not send magic link. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError(null);
    setGoogleLoading(true);
    try {
      trackEvent('signup_completed', { method: 'google' });
      await signInWithGoogle(nextDestination);
    } catch (err) {
      console.error('Google OAuth error:', err);
      setError(err.message || 'Google sign-up failed.');
      setGoogleLoading(false);
    }
  };

  const handleClose = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate('/');
    }
  };

  return (
    <div className="pt-20 pb-16 min-h-[94vh] bg-[#512D38]/10 backdrop-blur-md flex items-center justify-center px-4 sm:px-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
        className="w-full max-w-4xl bg-white rounded-3xl sm:rounded-[32px] border border-gray-100 shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2 relative"
      >
        <button
          type="button"
          onClick={handleClose}
          className="absolute top-5 right-5 z-20 w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-charcoal hover:bg-gray-100 transition-colors"
          title="Close"
        >
          <X size={18} />
        </button>

        <div className="hidden md:flex p-4 bg-gradient-to-br from-ivory to-champagne/30 items-center justify-center border-r border-gray-100">
          <AuthIllustration />
        </div>

        <div className="p-7 sm:p-10 lg:p-12 flex flex-col justify-center">
          <div className="text-center sm:text-left mb-6">
            <Link to="/" className="inline-flex items-center gap-2.5 mb-3">
              <Image
                src="/logo-aahvaaan-mark.webp"
                alt=""
                aria-hidden="true"
                width={34}
                height={34}
                className="h-8 w-8 rounded-full border border-gold/50 object-cover shrink-0 bg-[#FBF8EF]"
              />
              <span className="font-heading text-2xl font-bold text-wine tracking-wide">
                Aahvaaan
              </span>
            </Link>
            <h2 className="font-heading text-2xl sm:text-3xl font-bold text-charcoal">
              Start your free draft
            </h2>
            <p className="font-body text-xs text-charcoal/65 mt-1">
              Sign up instantly with Google or an email magic link — guests never need an account.
            </p>
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {success ? (
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-center">
              <CheckCircle2 size={36} className="text-emerald-600 mx-auto mb-2" />
              <h3 className="font-heading text-lg font-bold mb-1">Check Your Inbox</h3>
              <p className="text-xs text-emerald-700 leading-relaxed mb-4">
                We sent an instant sign-in magic link to <strong>{email}</strong>. Click it to open your draft editor right away.
              </p>
              <button
                type="button"
                onClick={() => setSuccess(false)}
                className="text-xs font-semibold text-emerald-800 underline"
              >
                Use a different email
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={handleGoogle}
                disabled={googleLoading}
                className="w-full py-3 px-4 rounded-xl border border-gray-200 hover:border-gray-300 bg-white hover:bg-gray-50 text-charcoal text-xs sm:text-sm font-semibold flex items-center justify-center gap-2.5 transition-all shadow-2xs hover:shadow-xs disabled:opacity-50"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="#4285F4"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                  />
                </svg>
                <span>{googleLoading ? 'Connecting...' : 'Continue with Google'}</span>
              </button>

              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-200" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white px-3 text-gray-400 font-medium">or email magic link</span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                <div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-4 py-2.5 sm:py-3 rounded-xl border border-gray-200 text-charcoal text-xs sm:text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-wine/20 focus:border-wine transition-all"
                  />
                </div>

                <div className="pt-1">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={agree}
                      onChange={(e) => setAgree(e.target.checked)}
                      className="w-3.5 h-3.5 text-wine rounded border-gray-300 focus:ring-wine"
                    />
                    <span className="text-[10px] sm:text-[11px] font-semibold text-charcoal/70 tracking-wider">
                      I AGREE TO TERMS OF SERVICE & PRIVACY POLICY
                    </span>
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 px-4 mt-2 rounded-2xl bg-gradient-to-r from-[#6B1D2F] via-[#851C34] to-[#A02845] hover:opacity-95 text-white font-body font-semibold text-xs sm:text-sm shadow-md hover:shadow-lg transition-all disabled:opacity-50 inline-flex items-center justify-center gap-2"
                >
                  <Mail size={15} />
                  <span>{loading ? 'Sending magic link...' : 'Email me a magic link'}</span>
                </button>
              </form>

              <div className="mt-4 text-center">
                <Link
                  to={loginHref}
                  className="text-xs text-wine hover:text-wine-dark font-medium transition-colors"
                >
                  Already have an account? Sign in
                </Link>
              </div>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
