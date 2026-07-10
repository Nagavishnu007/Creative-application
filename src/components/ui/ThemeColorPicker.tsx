import React, { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Palette, X, Check } from 'lucide-react';
import { useAppTheme } from '../../context/AppThemeContext';
import { COLOR_THEMES, type ThemeKey } from '../../colorThemes';

const THEMES: { key: ThemeKey; label: string; swatch: string; glow: string }[] = [
  { key: 'green',  label: 'Emerald', swatch: '#22c55e', glow: 'rgba(34,197,94,0.5)' },
  { key: 'red',    label: 'Rose',    swatch: '#f43f5e', glow: 'rgba(244,63,94,0.5)' },
  { key: 'yellow', label: 'Amber',   swatch: '#f59e0b', glow: 'rgba(245,158,11,0.5)' },
  { key: 'blue',   label: 'Sapphire',swatch: '#3b82f6', glow: 'rgba(59,130,246,0.5)' },
  { key: 'brown',  label: 'Bronze',  swatch: '#a16207', glow: 'rgba(161,98,7,0.5)' },
];

const INTRO_SEEN_KEY = 'vishnunest_theme_intro_seen';
// Track if we've already shown the intro in this browser session
const SESSION_INTRO_KEY = 'vishnunest_theme_intro_shown_session';

export const ThemeColorPicker: React.FC = () => {
  const { themeKey, setTheme } = useAppTheme();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [showIntro, setShowIntro] = useState(false);

  // Trigger introduction guide dynamically when landing on the login page
  useEffect(() => {
    if (
      location.pathname === '/login' &&
      !localStorage.getItem(INTRO_SEEN_KEY) &&
      !sessionStorage.getItem(SESSION_INTRO_KEY)
    ) {
      setShowIntro(true);
    }
  }, [location.pathname]);

  // Dismiss intro once they open the picker
  const handleOpen = () => {
    setOpen((v) => !v);
    if (showIntro) {
      setShowIntro(false);
      localStorage.setItem(INTRO_SEEN_KEY, '1');
      sessionStorage.setItem(SESSION_INTRO_KEY, '1');
    }
  };

  // Auto-dismiss intro after 5 seconds and mark as permanently seen
  useEffect(() => {
    if (!showIntro) return;
    
    // Mark permanently so they never see it again on future visits
    localStorage.setItem(INTRO_SEEN_KEY, '1');
    sessionStorage.setItem(SESSION_INTRO_KEY, '1');
    
    const t = setTimeout(() => {
      setShowIntro(false);
    }, 5000);
    return () => clearTimeout(t);
  }, [showIntro]);

  const palette = COLOR_THEMES[themeKey];

  return (
    /*
     * Always floating in the bottom-right corner.
     * Swatches and hint label open upwards.
     */
    <div className="fixed bottom-6 right-6 z-[99990] flex flex-col-reverse items-end gap-3 pointer-events-none">

      {/* ── Trigger button ── */}
      <div className="relative pointer-events-auto">
        {/* Pulse rings — decorative only */}
        {showIntro && (
          <>
            <span
              className="absolute inset-0 rounded-full animate-ping opacity-50 pointer-events-none"
              style={{ backgroundColor: palette.brand500 }}
            />
            <span
              className="absolute inset-[-4px] rounded-full animate-ping opacity-30 pointer-events-none"
              style={{ backgroundColor: palette.brand500, animationDelay: '0.3s' }}
            />
          </>
        )}

        <button
          onClick={handleOpen}
          className="relative w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-110 active:scale-95"
          title="Change theme color"
          style={{
            background: `linear-gradient(135deg, ${palette.brand500}, ${palette.brand700})`,
            boxShadow: `0 4px 20px ${palette.brand500}55, 0 2px 8px rgba(0,0,0,0.4)`,
          }}
        >
          {open
            ? <X className="w-5 h-5 text-white" />
            : <Palette className="w-5 h-5 text-white" />
          }
        </button>
      </div>

      {/* ── Hint label ── */}
      {showIntro && !open && (
        <div
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold animate-[fadeIn_0.5s_ease-out] whitespace-nowrap shadow-lg pointer-events-none select-none"
          style={{
            background: 'rgba(10,15,30,0.88)',
            backdropFilter: 'blur(16px)',
            border: `1px solid ${palette.brand500}55`,
            color: palette.brand400,
            boxShadow: `0 4px 20px rgba(0,0,0,0.4), 0 0 12px ${palette.brand500}33`,
          }}
        >
          <Palette className="w-3.5 h-3.5" />
          <span>Change Theme Color</span>
          <span className="text-base animate-bounce-subtle ml-0.5">↓</span>
        </div>
      )}

      {/* ── Color swatches panel — pointer-events-auto ONLY when open ── */}
      <div
        className={`flex flex-col items-center gap-2.5 p-3 rounded-2xl border border-white/10 transition-all duration-300 ease-out ${
          open ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
               : 'opacity-0 scale-90 translate-y-4 pointer-events-none'
        }`}
        style={{
          background: 'rgba(10,15,30,0.88)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          boxShadow: '0 8px 40px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.07)',
        }}
      >
        <span className="text-[10px] font-semibold tracking-widest uppercase text-slate-500 mb-0.5">Theme Color</span>

        {THEMES.map(({ key, label, swatch, glow }) => {
          const isActive = themeKey === key;
          return (
            <button
              key={key}
              onClick={() => { setTheme(key); }}
              title={label}
              className="relative group flex items-center justify-center w-8 h-8 rounded-full transition-all duration-200 hover:scale-110 active:scale-95"
              style={{
                backgroundColor: swatch,
                boxShadow: isActive
                  ? `0 0 0 3px rgba(255,255,255,0.92), 0 0 18px ${glow}`
                  : `0 0 0 2px rgba(255,255,255,0.12), 0 2px 8px rgba(0,0,0,0.4)`,
                transform: isActive ? 'scale(1.18)' : undefined,
              }}
            >
              {isActive && <Check className="w-3.5 h-3.5 text-white drop-shadow-md" strokeWidth={3} />}

              {/* Side tooltip */}
              <span
                className="absolute right-10 bg-slate-800 text-white text-[10px] font-semibold px-2 py-1 rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 pointer-events-none"
                style={{ border: '1px solid rgba(255,255,255,0.1)' }}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default ThemeColorPicker;
