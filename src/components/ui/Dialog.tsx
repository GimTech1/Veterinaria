import { useEffect, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  footer?: ReactNode;
}

const sizes = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
};

export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  size = 'md',
  footer,
}: DialogProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      {/* Backdrop com blur forte e tom navy translúcido */}
      <div
        className={cn(
          'absolute inset-0 bg-brand-900/40 backdrop-blur-md',
          'animate-[fade-in_220ms_ease-out]',
        )}
        onClick={onClose}
        aria-hidden
      />

      {/* Modal com glass effect e animação pop-in */}
      <div
        role="dialog"
        aria-modal
        className={cn(
          'relative bg-white shadow-lift',
          'flex flex-col w-full max-h-[92dvh]',
          'sm:rounded-3xl rounded-t-3xl',
          'border border-white/60 ring-1 ring-ink-700/5',
          'animate-[pop-in_260ms_cubic-bezier(0.34,1.56,0.64,1)]',
          'overflow-hidden',
          sizes[size],
        )}
      >
        {(title || description) && (
          <div className="flex items-start justify-between gap-4 px-7 pt-6 pb-5 relative">
            <div className="min-w-0 flex-1">
              {title && (
                <h2 className="heading-display text-xl sm:text-2xl leading-tight">
                  {title}
                </h2>
              )}
              {description && (
                <p className="text-sm text-ink-400 mt-1.5 leading-relaxed">
                  {description}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              className="text-ink-300 hover:text-ink-700 hover:bg-cream-100 p-2 -m-1 rounded-xl transition-colors flex-shrink-0"
              aria-label="Fechar"
            >
              <X size={18} />
            </button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-7 pb-2">
          {children}
        </div>

        {footer && (
          <div className="flex items-center justify-end gap-2 px-7 py-4 border-t border-cream-200 bg-cream-50/50">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
