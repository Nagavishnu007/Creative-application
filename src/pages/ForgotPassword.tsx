import React, { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Mail, ArrowLeft, KeyRound, CheckCircle } from 'lucide-react';
import { sendPasswordResetEmail } from 'firebase/auth';
import { auth } from '../firebase';
import { useAppTheme } from '../context/AppThemeContext';
import Input from '../components/ui/Input';

const PageWrapper = ({ palette, children }: { palette: any; children: React.ReactNode }) => (
  <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden transition-colors duration-500" style={{ backgroundColor: '#020617' }}>
    {/* Animated Background Orbs — themed */}
    <div className="absolute inset-0 pointer-events-none">
      <div className="absolute -top-32 -left-32 w-[500px] h-[500px] rounded-full blur-[100px] animate-pulse-subtle" style={{ backgroundColor: palette.bgOrb }} />
      <div className="absolute -bottom-32 -right-32 w-[500px] h-[500px] rounded-full blur-[100px] animate-pulse-subtle" style={{ backgroundColor: palette.bgOrb2, animationDelay: '1s' }} />

      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '64px 64px'
        }}
      />
    </div>
    <div className="w-full max-w-md relative z-10 animate-[slideUp_0.6s_cubic-bezier(0.16,1,0.3,1)_forwards] p-4">
      {children}
    </div>
  </div>
);

const ForgotPassword: React.FC = () => {
  const { palette } = useAppTheme();
  const [email, setEmail] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setError('Please enter your email address.');
      return;
    }
    if (!trimmedEmail.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setLoading(true);

    try {
      await sendPasswordResetEmail(auth, trimmedEmail);
      setSuccess(true);
    } catch (err: unknown) {
      if (err instanceof Error) {
        const code = (err as { code?: string }).code ?? '';
        if (code === 'auth/user-not-found') {
          setError('No account found with this email address.');
        } else if (code === 'auth/invalid-email') {
          setError('Please enter a valid email address.');
        } else {
          setError(err.message || 'Failed to send password reset email.');
        }
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageWrapper palette={palette}>
      {/* Brand Header */}
      <div className="text-center mb-8">
        <div
          className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4 group hover:scale-105 transition-transform duration-300"
          style={{
            background: `linear-gradient(135deg, ${palette.brand500}, ${palette.brand700})`,
            boxShadow: `0 8px 24px ${palette.brand500}40`,
          }}
        >
          <KeyRound className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Forgot<span style={{ color: palette.brand400 }}>Password?</span>
        </h1>
        <p className="text-slate-500 text-xs mt-1 tracking-widest uppercase">Premium Real Estate</p>
      </div>

      {/* Card with Running Border Animation */}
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
          {success ? (
            <div className="space-y-6 text-center animate-fade-in">
              <div
                role="status"
                className="flex items-center gap-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 px-4 py-3 text-sm text-emerald-200 mb-2"
              >
                <CheckCircle className="w-4 h-4 flex-shrink-0 text-emerald-400" />
                <span>We sent a password reset link to <strong className="text-white">{email}</strong>. Check your inbox (and spam folder) to complete the reset.</span>
              </div>
              <Link
                to="/login"
                className="btn-primary w-full inline-flex items-center justify-center gap-2 mt-4"
                style={{ backgroundColor: palette.brand600 }}
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              <p className="text-slate-400 text-sm text-center leading-relaxed">
                Enter your email address and we'll send you a link to reset your password.
              </p>

              {/* Email Input */}
              <Input
                id="reset-email"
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

              {/* Error Message */}
              {error && (
                <div
                  role="alert"
                  className="rounded-xl bg-rose-500/10 border border-rose-500/20 px-4 py-3 text-sm text-rose-200 animate-fade-in flex items-center gap-2"
                >
                  <span className="flex-shrink-0 w-4 h-4 rounded-full bg-rose-500/20 flex items-center justify-center text-rose-500 font-bold text-xs">!</span>
                  <span>{error}</span>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full mt-2"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2 inline-block" />
                    Sending link…
                  </>
                ) : (
                  'Send Reset Link'
                )}
              </button>

              {/* Back to Login Link */}
              <div className="pt-2 text-center">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Sign In
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </PageWrapper>
  );
};

export default ForgotPassword;
