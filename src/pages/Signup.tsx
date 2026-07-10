import React, { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { User as UserIcon, Mail, Lock, Eye, EyeOff, MailCheck, Building2, ShieldCheck } from 'lucide-react';
import {
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  signOut,
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { useAppTheme } from '../context/AppThemeContext';
import Input from '../components/ui/Input';
import type { AppPalette } from '../context/AppThemeContext';

// ─────────────────────────────────────────────────────────────────────────────
// PageWrapper MUST live outside Signup so React doesn't treat it as a
// new component type on every render (which would unmount/remount inputs).
// ─────────────────────────────────────────────────────────────────────────────
const PageWrapper = ({ palette, children }: { palette: AppPalette; children: React.ReactNode }) => (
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


interface FormState {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
}

const Signup: React.FC = () => {
  const { palette } = useAppTheme();

  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [verificationSent, setVerificationSent] = useState<boolean>(false);

  const handleChange = (field: keyof FormState) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    setError('');
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (!form.name.trim()) { setError('Please enter your full name.'); return; }
    if (!form.email.includes('@')) { setError('Please enter a valid email address.'); return; }
    if (form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }
    if (form.password !== form.confirmPassword) { setError('Passwords do not match.'); return; }

    setLoading(true);

    try {
      const { user } = await createUserWithEmailAndPassword(
        auth,
        form.email.toLowerCase().trim(),
        form.password
      );

      await updateProfile(user, { displayName: form.name.trim() });
      await sendEmailVerification(user);

      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        name: form.name.trim(),
        email: form.email.toLowerCase().trim(),
        createdAt: serverTimestamp(),
        emailVerified: false,
      });

      await signOut(auth);
      setVerificationSent(true);
    } catch (err: unknown) {
      if (err instanceof Error) {
        const code = (err as { code?: string }).code ?? '';
        if (code === 'auth/email-already-in-use') {
          setError('An account with this email already exists.');
        } else if (code === 'auth/invalid-email') {
          setError('Please enter a valid email address.');
        } else if (code === 'auth/weak-password') {
          setError('Password must be at least 6 characters.');
        } else {
          setError(err.message || 'Registration failed. Please try again.');
        }
      }
    } finally {
      setLoading(false);
    }
  };


  // ── Verification-sent screen
  if (verificationSent) {
    return (
      <PageWrapper palette={palette}>
        <div className="text-center mb-8">
          <div
            className="inline-flex items-center justify-center w-14 h-14 rounded-2xl mb-4"
            style={{ background: `linear-gradient(135deg, ${palette.brand500}, ${palette.brand700})`, boxShadow: `0 8px 24px ${palette.brand500}40` }}
          >
            <MailCheck className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Verify your email</h1>
        </div>

        <div className="running-border-card text-center">
          <div
            className="running-border-card-content p-8 space-y-5"
            style={{
              background: '#0f172a',
              backdropFilter: 'blur(24px)',
              WebkitBackdropFilter: 'blur(24px)',
              boxShadow: 'none'
            }}
          >

            <p className="text-sm text-slate-400">
              We sent a verification link to{' '}
              <span className="font-semibold text-white">{form.email}</span>.
              <br />
              Click the link in the email (and check your spam folder if not received), then sign in.
            </p>
            <Link
              to="/login"
              className="block w-full py-3 px-4 rounded-xl font-semibold text-white transition-all hover:opacity-90"
              style={{ backgroundColor: palette.brand600 }}
            >
              Go to Sign In
            </Link>
          </div>
        </div>
      </PageWrapper>
    );
  }

  // ── Registration form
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
          <Building2 className="w-7 h-7 text-white" />
        </div>
        <h1 className="text-2xl font-bold text-white tracking-tight">
          Vishnu<span style={{ color: palette.brand400 }}>Nest</span>
        </h1>
        <p className="text-slate-500 text-xs mt-1 tracking-widest uppercase">Premium Real Estate</p>
      </div>

      {/* Glass Card */}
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


          <div className="mb-7 text-center">
            <h2 className="text-xl font-bold text-white">Create Account</h2>
            <p className="text-sm text-slate-400 mt-1">Start managing your properties today</p>
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {/* Full Name */}
            <Input
              id="signup-name"
              type="text"
              label="Full Name"
              autoComplete="name"
              placeholder="John Doe"
              value={form.name}
              onChange={handleChange('name')}
              icon={UserIcon}
              variant="glass"
              required
            />

            {/* Email */}
            <Input
              id="signup-email"
              type="email"
              label="Email Address"
              autoComplete="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange('email')}
              icon={Mail}
              variant="glass"
              required
            />

            {/* Password */}
            <Input
              id="signup-password"
              type={showPassword ? 'text' : 'password'}
              label="Password"
              autoComplete="new-password"
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={handleChange('password')}
              icon={Lock}
              variant="glass"
              required
              rightElement={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="text-slate-500 hover:text-emerald-400 transition-colors flex items-center justify-center"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              }
            />

            {/* Confirm Password */}
            <Input
              id="signup-confirm"
              type={showPassword ? 'text' : 'password'}
              label="Confirm Password"
              autoComplete="new-password"
              placeholder="Repeat your password"
              value={form.confirmPassword}
              onChange={handleChange('confirmPassword')}
              icon={Lock}
              variant="glass"
              required
            />

            {/* Error message */}
            {error && (
              <div
                role="alert"
                className="flex items-center gap-2 rounded-xl px-4 py-3 text-sm animate-[fadeIn_0.3s_ease-out]"
                style={{ background: 'rgba(244,63,94,0.1)', border: '1px solid rgba(244,63,94,0.25)', color: '#fda4af' }}
              >
                <span className="flex-shrink-0 w-4 h-4 rounded-full bg-rose-500/20 flex items-center justify-center text-rose-400 font-bold text-xs">!</span>
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              id="signup-submit"
              type="submit"
              disabled={loading}
              className="w-full mt-2 h-11 rounded-xl font-semibold text-sm text-white relative overflow-hidden group transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed"
              style={{
                background: `linear-gradient(135deg, ${palette.brand500}, ${palette.brand700})`,
                boxShadow: `0 4px 20px ${palette.brand500}25`,
              }}
            >
              <span className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              <span className="relative flex items-center justify-center gap-2">
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Creating account…
                  </>
                ) : (
                  'Create Account'
                )}
              </span>
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-slate-400">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-semibold transition-colors"
              style={{ color: palette.brand400 }}
            >
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {/* Bottom Security Badge */}
      <div className="flex items-center justify-center gap-2 mt-5 text-slate-600 text-xs tracking-wide">
        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600/60" style={{ color: `${palette.brand600}99` }} />
        <span>Secured with end-to-end encryption</span>
      </div>
    </PageWrapper>
  );
};

export default Signup;
