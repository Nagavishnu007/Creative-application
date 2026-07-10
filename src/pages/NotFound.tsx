import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import Logo from '../components/ui/Logo';
import { useAuth } from '../context/AuthContext';

const NotFound: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const handleReturn = () => {
    if (currentUser) {
      navigate('/dashboard');
    } else {
      navigate('/login');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 p-4 relative overflow-hidden">
      {/* Background decorative blobs */}
      <div className="absolute -top-40 -left-40 w-96 h-96 rounded-full bg-brand-500/10 blur-3xl animate-pulse-subtle" />
      <div className="absolute -bottom-40 -right-40 w-96 h-96 rounded-full bg-emerald-400/10 blur-3xl animate-pulse-subtle" style={{ animationDelay: '1s' }} />

      <div className="w-full max-w-lg text-center animate-slide-up space-y-6 z-10">
        {/* Logo / Branding */}
        <Logo />

        {/* 404 Glass Card */}
        <div className="glass-panel p-8 sm:p-12 space-y-6">
          
          {/* Animated SVG illustration */}
          <div className="relative h-44 flex items-center justify-center">
            {/* Outer spinning radar circle */}
            <div className="absolute w-36 h-36 border-2 border-dashed border-emerald-500/30 rounded-full animate-[spin_20s_linear_infinite]" />
            <div className="absolute w-24 h-24 border border-dashed border-brand-500/20 rounded-full animate-[spin_10s_linear_infinite_reverse]" />
            
            {/* Floating house SVG */}
            <svg 
              className="w-28 h-28 text-brand-500 drop-shadow-[0_0_15px_rgba(16,185,129,0.3)] animate-[bounce_3s_ease-in-out_infinite]" 
              viewBox="0 0 24 24" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="1.5" 
              strokeLinecap="round" 
              strokeLinejoin="round"
            >
              <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
              <polyline points="9 22 9 12 15 12 15 22" />
              <circle cx="12" cy="12" r="3" className="fill-slate-900/50 stroke-emerald-400 stroke-2 animate-pulse" />
            </svg>
            
            {/* Glowing 404 text */}
            <div className="absolute -bottom-4 font-black text-6xl tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-brand-400 select-none drop-shadow-[0_4px_10px_rgba(0,0,0,0.3)]">
              404
            </div>
          </div>

          <div className="space-y-2 pt-4">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-800 leading-tight">
              Lost in Transition?
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-sm mx-auto">
              We couldn't find the property address or page you were searching for. Let's get you back on track!
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
            <button
              onClick={() => navigate(-1)}
              className="btn-secondary w-full sm:w-auto flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" />
              Go Back
            </button>
            <button
              onClick={handleReturn}
              className="btn-primary w-full sm:w-auto flex items-center justify-center gap-2"
            >
              <Home className="w-4 h-4" />
              {currentUser ? 'Back to Dashboard' : 'Back to Login'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
