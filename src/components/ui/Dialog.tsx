import React from 'react';
import {
  Root,
  Portal,
  Overlay,
  Content,
  Title,
  Description,
  Close,
} from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { theme } from '../../theme';

interface DialogProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  className?: string;
}

export const Dialog: React.FC<DialogProps> = ({
  isOpen,
  onClose,
  title,
  description,
  children,
  className = ''
}) => {
  return (
    <Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Portal>
        {/* Backdrop: blurred dark overlay */}
        <Overlay
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 50,
            backgroundColor: theme.colors.backdrop,
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            animation: 'fadeIn 0.2s ease-out',
          }}
        />

        {/* Modal panel */}
        <Content
          style={{
            position: 'fixed',
            left: '50%',
            top: '50%',
            zIndex: 51,
            width: 'calc(100% - 2rem)',
            maxWidth: '36rem',
            transform: 'translate(-50%, -50%)',
            animation: 'dialogSlideUp 0.35s cubic-bezier(0.16, 1, 0.3, 1)',
            outline: 'none',
          }}
          className={`rounded-2xl bg-white border border-slate-100 shadow-[0_20px_25px_-5px_rgba(0,0,0,0.1)] p-6 ${className}`}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-4">
            <div>
              <Title className="text-xl font-bold text-slate-900">
                {title}
              </Title>
              {description && (
                <Description className="text-sm text-slate-500 mt-0.5">
                  {description}
                </Description>
              )}
            </div>

            <Close asChild>
              <button
                type="button"
                className="rounded-full p-1.5 text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                aria-label="Close dialog"
              >
                <X className="w-5 h-5" />
              </button>
            </Close>
          </div>

          {/* Scrollable content area */}
          <div style={{ maxHeight: 'calc(80vh - 120px)', overflowY: 'auto', paddingRight: '2px' }}>
            {children}
          </div>
        </Content>
      </Portal>
    </Root>
  );
};

export default Dialog;
