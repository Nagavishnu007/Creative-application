import React from 'react';
import type { InputHTMLAttributes } from 'react';
import type { LucideIcon } from 'lucide-react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  id: string;
  icon?: LucideIcon;
  rightElement?: React.ReactNode;
  variant?: 'default' | 'glass';
}

export const Input: React.FC<InputProps> = ({
  label,
  id,
  icon: Icon,
  rightElement,
  className = '',
  variant = 'default',
  ...props
}) => {
  const isGlass = variant === 'glass';

  return (
    <div className="w-full flex flex-col group">
      {label && (
        <label
          htmlFor={id}
          className={`block text-sm font-semibold mb-1.5 transition-colors duration-200 ${
            isGlass
              ? 'text-slate-300 group-focus-within:text-brand-400'
              : 'text-slate-600 label'
          }`}
        >
          {label}
        </label>
      )}

      <div className="relative flex items-center w-full">
        {/* Absolute Left Icon */}
        {Icon && (
          <div className="absolute left-3.5 flex items-center justify-center pointer-events-none z-10 transition-colors duration-200">
            <Icon className={`w-4 h-4 transition-colors duration-200 ${isGlass ? 'text-slate-500 group-focus-within:text-brand-400' : 'text-slate-400'}`} />
          </div>
        )}

        <input
          id={id}
          className={`
            ${isGlass
              ? `w-full h-11 rounded-xl px-3.5 text-sm font-medium text-white placeholder:text-slate-500
                 bg-white/5 border border-white/10 backdrop-blur-sm
                 focus:outline-none focus:border-brand-500/60 focus:bg-white/8 focus:ring-2 focus:ring-brand-500/20
                 hover:border-white/20 hover:bg-white/8
                 transition-all duration-200 ease-out`
              : `input-base`
            }
            ${Icon ? 'pl-10' : ''}
            ${rightElement ? 'pr-11' : ''}
            ${className}
          `}
          {...props}
        />

        {/* Absolute Right Element (e.g. show/hide password trigger) */}
        {rightElement && (
          <div className="absolute right-3.5 flex items-center justify-center z-10">
            {rightElement}
          </div>
        )}
      </div>
    </div>
  );
};

export default Input;
