import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leftIcon?: ReactNode;
  rightSlot?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, hint, error, leftIcon, rightSlot, id, ...rest }, ref) => {
    const inputId = id || rest.name;
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={inputId} className="block text-sm font-medium text-ink-600 mb-1.5">
            {label}
          </label>
        )}
        <div
          className={cn(
            'flex items-center gap-2 h-11 px-3.5 rounded-xl bg-white border transition-colors',
            'border-ivory-300 focus-within:border-brand-500 focus-within:shadow-ring',
            error && 'border-red-400 focus-within:border-red-500',
          )}
        >
          {leftIcon && <span className="text-ink-300 flex-shrink-0">{leftIcon}</span>}
          <input
            ref={ref}
            id={inputId}
            className={cn(
              'flex-1 bg-transparent text-sm text-ink-700 placeholder:text-ink-300',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              className,
            )}
            {...rest}
          />
          {rightSlot}
        </div>
        {(hint || error) && (
          <p className={cn('mt-1.5 text-xs', error ? 'text-red-600' : 'text-ink-400')}>
            {error ?? hint}
          </p>
        )}
      </div>
    );
  },
);
Input.displayName = 'Input';
