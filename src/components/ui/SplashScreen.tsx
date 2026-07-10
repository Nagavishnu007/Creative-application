import React, { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [isFadingOut, setIsFadingOut] = useState(false);

  // 5-second progress loader
  useEffect(() => {
    const totalTime = 5000; // 5 seconds
    const intervalTime = 50; // Update every 50ms
    const step = 100 / (totalTime / intervalTime); // increment step

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        const next = prev + step;
        if (next >= 100) {
          clearInterval(progressInterval);
          return 100;
        }
        return next;
      });
    }, intervalTime);

    return () => clearInterval(progressInterval);
  }, []);

  // Trigger fade out and complete callback
  useEffect(() => {
    if (progress === 100) {
      const fadeTimeout = setTimeout(() => {
        setIsFadingOut(true);
        // Wait for fade-out transition (900ms) to finish before mounting Login UI
        const completionTimeout = setTimeout(() => {
          onComplete();
        }, 900);
        return () => clearTimeout(completionTimeout);
      }, 500); // Short hold at 100% before starting fade

      return () => clearTimeout(fadeTimeout);
    }
  }, [progress, onComplete]);

  // Disable scrolling when active
  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[999999] flex flex-col items-center justify-center bg-slate-950 p-6 select-none
        ${isFadingOut ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'}
      `}
      style={{ transition: 'opacity 0.9s ease-in-out, transform 0.9s ease-in-out' }}
    >
      {/* Premium Backdrop Glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[20%] left-[20%] w-[50%] h-[50%] bg-emerald-500/5 rounded-full blur-[120px] animate-pulse-subtle" />
        <div className="absolute bottom-[20%] right-[20%] w-[50%] h-[50%] bg-brand-500/5 rounded-full blur-[120px] animate-pulse-subtle" style={{ animationDelay: '1.5s' }} />
      </div>

      {/* Main Content Area (centered) */}
      <div className="flex flex-col items-center justify-center max-w-xl w-full relative z-10 text-center">

        {/* Spaced Animated Branding Title */}
        <div className="h-20 flex items-center justify-center mb-4 select-none translate-x-[0.125em]">
          <h1 className="text-5xl md:text-6xl font-black tracking-[0.3em] uppercase drop-shadow-[0_0_25px_rgba(16,185,129,0.35)]">
            {["V", "I", "S", "H", "N", "U"].map((char, idx) => {
              // Gradient: left letters emerald, right letters teal-cyan
              const gradients = [
                'from-emerald-300 to-emerald-400',
                'from-emerald-400 to-teal-400',
                'from-teal-300 to-teal-400',
                'from-teal-400 to-cyan-400',
                'from-cyan-300 to-cyan-400',
                'from-cyan-400 to-sky-400',
              ];
              return (
                <span
                  key={idx}
                  className={`inline-block opacity-0 animate-[fadeInLetter_1.2s_cubic-bezier(0.16,1,0.3,1)_forwards] bg-gradient-to-b ${gradients[idx]} bg-clip-text text-transparent`}
                  style={{ animationDelay: `${idx * 0.45}s` }}
                >
                  {char}
                </span>
              );
            })}
          </h1>
        </div>

        {/* End-to-End Encryption Content */}
        <div 
          className="flex flex-col items-center gap-2.5 mt-8 max-w-md px-6 opacity-0 animate-[fadeIn_1.2s_ease-out_forwards]"
          style={{ animationDelay: '3.0s' }}
        >
          <div className="flex items-center gap-2 text-base font-bold tracking-widest uppercase">
            <Lock className="w-5 h-5 text-teal-400 animate-pulse-subtle" />
            <span className="bg-gradient-to-r from-teal-300 to-cyan-400 bg-clip-text text-transparent">End-to-End Encrypted</span>
          </div>
          <p className="text-slate-400 text-sm leading-relaxed max-w-[340px]">
            Your personal details, property listings, and transaction details are locked with high-grade cryptography to ensure absolute security and privacy.
          </p>
        </div>

      </div>
    </div>
  );
};

export default SplashScreen;
