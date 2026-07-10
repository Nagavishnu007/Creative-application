import React, { useState, useEffect } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, CheckCircle } from 'lucide-react';
import {
  signInWithEmailAndPassword,
  sendEmailVerification,
  signOut,
} from 'firebase/auth';
import { auth } from '../firebase';
import { useAppTheme } from '../context/AppThemeContext';
import Logo from '../components/ui/Logo';
import Input from '../components/ui/Input';

interface LocationState {
  registered?: boolean;
}

const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as LocationState | null;
  const { palette } = useAppTheme();

  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');
  // Track if we just resent the verification email
  const [resendSent, setResendSent] = useState<boolean>(false);

  // Show a success message when redirected here after registration
  useEffect(() => {
    if (state?.registered) {
      setSuccessMsg('Account created! Please verify your email first, then sign in.');
    }
  }, [state]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setResendSent(false);

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);

    try {
      // Sign in with Firebase Auth
      const { user } = await signInWithEmailAndPassword(
        auth,
        email.toLowerCase().trim(),
        password
      );

      // Block login if email is not yet verified
      if (!user.emailVerified) {
        await signOut(auth);
        setError(
          'Your email is not verified yet. Please check your inbox and click the verification link.'
        );
        setLoading(false);
        return;
      }

      // Success — AuthContext (onAuthStateChanged) will update the state,
      // and App.tsx ProtectedRoute will allow navigation to /dashboard.
      navigate('/dashboard');
    } catch (err: unknown) {
      if (err instanceof Error) {
        const code = (err as { code?: string }).code ?? '';
        if (
          code === 'auth/user-not-found' ||
          code === 'auth/wrong-password' ||
          code === 'auth/invalid-credential' ||
          code === 'auth/invalid-email'
        ) {
          setError('Invalid email or password. Please try again.');
        } else if (code === 'auth/too-many-requests') {
          setError('Too many failed attempts. Please try again later.');
        } else {
          setError(err.message || 'Sign in failed. Please try again.');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  /** Resend the verification email if the user didn't receive it */
  const handleResendVerification = async () => {
    if (!email || !password) {
      setError('Enter your email and password above to resend the verification link.');
      return;
    }
    try {
      const { user } = await signInWithEmailAndPassword(
        auth,
        email.toLowerCase().trim(),
        password
      );
      if (!user.emailVerified) {
        await sendEmailVerification(user);
        await signOut(auth);
        setResendSent(true);
        setError('');
      }
    } catch {
      setError('Could not resend verification email. Check your credentials above.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden transition-colors duration-500" style={{ backgroundColor: '#020617' }}>

      {/* Animated Background Orbs — themed */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full blur-[100px] animate-pulse-subtle" style={{ backgroundColor: palette.bgOrb }} />
        <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] rounded-full blur-[100px] animate-pulse-subtle" style={{ backgroundColor: palette.bgOrb2, animationDelay: '1s' }} />

        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
            backgroundSize: '64px 64px'
          }}
        />
      </div>

      <div className="w-full max-w-md animate-slide-up">
        {/* Logo / Branding */}
        <Logo className="mb-8" />

        {/* Glass Card with Running Border Animation */}
        <div className="running-border-card">
          <div
            className="running-border-card-content p-8"
            style={{
              background: '#0f172a',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              boxShadow: 'none'
            }}
          >


            <div className="mb-6 text-center">
              <h2 className="text-2xl font-bold text-white">Welcome back</h2>
              <p className="text-sm text-slate-400 mt-1">Sign in to your account to continue</p>
            </div>

            {/* Registration success banner */}
            {successMsg && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 text-sm text-emerald-200 mb-4 animate-fade-in"
              >
                <CheckCircle className="w-4 h-4 flex-shrink-0" />
                {successMsg}
              </div>
            )}

            {/* Resend confirmation banner */}
            {resendSent && (
              <div
                role="status"
                className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 text-sm text-emerald-200 mb-4 animate-fade-in"
              >
                <CheckCircle className="w-4 h-4 flex-shrink-0" />
                Verification email resent! Please check your inbox.
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Email */}
              <Input
                id="login-email"
                type="email"
                label="Email Address"
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(''); }}
                icon={Mail}
                variant="glass"
                required
              />

              {/* Password */}
              <Input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                label="Password"
                autoComplete="current-password"
                placeholder="Your password"
                value={password}
                onChange={(e) => { setPassword(e.target.value); setError(''); }}
                icon={Lock}
                variant="glass"
                required
                rightElement={
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="text-slate-400 hover:text-slate-300 transition-colors flex items-center justify-center"
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                  </button>
                }
              />

              <div className="flex justify-end px-1 -mt-1">
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-slate-400 hover:text-white transition-colors"
                >
                  Forgot password?
                </Link>
              </div>

              {/* Error message */}
              {error && (
                <div
                  role="alert"
                  className="rounded-xl bg-rose-500/10 border border-rose-500/20 px-4 py-3 text-sm text-rose-200 animate-fade-in space-y-2"
                >
                  <div className="flex items-center gap-2">
                    <span className="flex-shrink-0 w-4 h-4 rounded-full bg-rose-500/20 flex items-center justify-center text-rose-500 font-bold text-xs">!</span>
                    {error}
                  </div>
                  {/* Show "Resend" link if the error is about verification */}
                  {error.includes('not verified') && (
                    <button
                      type="button"
                      onClick={handleResendVerification}
                      className="text-xs font-semibold text-rose-300 hover:text-white underline transition-colors pl-6"
                    >
                      Resend verification email
                    </button>
                  )}
                </div>
              )}

              <button
                id="login-submit"
                type="submit"
                disabled={loading}
                className="btn-primary w-full mt-2"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in…
                  </>
                ) : (
                  'Sign In'
                )}
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-400">
              Don't have an account?{' '}
              <Link
                to="/signup"
                className="font-semibold text-brand-400 hover:text-brand-300 transition-colors"
              >
                Create one
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
