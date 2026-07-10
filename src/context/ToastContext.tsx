import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle2, XCircle, Info, X } from 'lucide-react';

// ─────────────────────────────────────────────────────────────────────────────
//  Toast Notification System
//  Usage: import { useToast } from '@/context/ToastContext'
//         const { showToast } = useToast()
//         showToast('Property added!', 'success')
// ─────────────────────────────────────────────────────────────────────────────

export type ToastType = 'success' | 'error' | 'info';

interface Toast {
  id: number;
  message: string;
  type: ToastType;
  exiting?: boolean;
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = React.createContext<ToastContextValue>({ showToast: () => {} });

export const useToast = () => React.useContext(ToastContext);

// ── Individual Toast Item ────────────────────────────────────────────────────
const ToastItem: React.FC<{ toast: Toast; onDismiss: (id: number) => void }> = ({
  toast,
  onDismiss,
}) => {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 3800);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  const config = {
    success: {
      bar: 'bg-emerald-500',
      icon: <CheckCircle2 className="w-5 h-5 text-emerald-500 flex-shrink-0" />,
      label: 'Success',
    },
    error: {
      bar: 'bg-rose-500',
      icon: <XCircle className="w-5 h-5 text-rose-500 flex-shrink-0" />,
      label: 'Error',
    },
    info: {
      bar: 'bg-blue-500',
      icon: <Info className="w-5 h-5 text-blue-500 flex-shrink-0" />,
      label: 'Info',
    },
  }[toast.type];

  return (
    <div
      className={`
        group relative flex items-center gap-3
        bg-white border border-slate-200 shadow-2xl
        rounded-2xl overflow-hidden pr-4 pl-0 py-0
        min-w-[280px] max-w-[400px]
        transition-all duration-500 ease-out
        ${toast.exiting ? 'opacity-0 translate-x-8 scale-95' : 'opacity-100 translate-x-0 scale-100'}
        cursor-pointer hover:shadow-xl hover:scale-[1.02]
      `}
      style={{ animation: toast.exiting ? undefined : 'toastSlideIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) both' }}
      onClick={() => onDismiss(toast.id)}
      role="alert"
    >
      {/* Colored left bar */}
      <div className={`self-stretch w-1 ${config.bar} flex-shrink-0`} />

      {/* Icon */}
      <div className="pl-3 py-4">
        {config.icon}
      </div>

      {/* Text */}
      <div className="flex-1 py-4 pr-1">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-0.5">{config.label}</p>
        <p className="text-sm font-semibold text-slate-800 leading-snug">{toast.message}</p>
      </div>

      {/* Dismiss X */}
      <button
        onClick={(e) => { e.stopPropagation(); onDismiss(toast.id); }}
        className="ml-1 p-1.5 rounded-lg text-slate-300 hover:text-slate-600 hover:bg-slate-100 transition-colors flex-shrink-0"
        aria-label="Dismiss"
      >
        <X className="w-3.5 h-3.5" />
      </button>

      {/* Progress bar */}
      <div
        className={`absolute bottom-0 left-0 h-0.5 ${config.bar} opacity-40`}
        style={{ animation: 'toastProgress 3.8s linear forwards' }}
      />
    </div>
  );
};

// ── Provider ────────────────────────────────────────────────────────────────
export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const showToast = useCallback((message: string, type: ToastType = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
  }, []);

  const dismiss = useCallback((id: number) => {
    // Mark as exiting first for animation, then remove
    setToasts((prev) => prev.map((t) => t.id === id ? { ...t, exiting: true } : t));
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 400);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {/* Keyframes injected via style tag */}
      <style>{`
        @keyframes toastSlideIn {
          from { opacity: 0; transform: translateX(60px) scale(0.92); }
          to   { opacity: 1; transform: translateX(0)    scale(1); }
        }
        @keyframes toastProgress {
          from { width: 100%; }
          to   { width: 0%; }
        }
      `}</style>

      {/* Toast stack — fixed bottom-right */}
      <div className="fixed bottom-6 right-6 z-[99999] flex flex-col gap-3 items-end pointer-events-none">
        {toasts.map((t) => (
          <div key={t.id} className="pointer-events-auto">
            <ToastItem toast={t} onDismiss={dismiss} />
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export default ToastContext;
