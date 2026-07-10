import React from 'react';
import { Building2 } from 'lucide-react';

interface LogoProps {
  size?: 'sm' | 'lg';
  variant?: 'light' | 'dark';
  className?: string;
}

export const Logo: React.FC<LogoProps> = ({
  size = 'lg',
  variant = 'light',
  className = ''
}) => {
  const isLg = size === 'lg';
  const isLight = variant === 'light';

  return (
    <div className={`flex items-center ${isLg ? 'justify-center gap-3' : 'gap-2.5'} ${className}`}>
      {/* Icon frame */}
      <div className={`
        rounded-2xl bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center 
        ${isLg ? 'w-11 h-11 shadow-lg shadow-brand-500/30' : 'w-9 h-9 shadow-sm shadow-brand-500/30'}
      `}>
        <Building2 className={isLg ? 'w-6 h-6 text-white' : 'w-5 h-5 text-white'} />
      </div>

      {/* Brand typography */}
      {isLg ? (
        <div className="text-left">
          <h1 className="text-2xl font-bold text-white tracking-tight">VishnuNest</h1>
          <p className="text-xs text-slate-400">Premium Real Estate Platform</p>
        </div>
      ) : (
        <span className={`text-lg font-bold tracking-tight ${isLight ? 'text-slate-900' : 'text-white'}`}>
          Vishnu<span className="text-brand-600">Nest</span>
        </span>
      )}
    </div>
  );
};

export default Logo;
