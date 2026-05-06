import { forwardRef, type TextareaHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, label, hint, error, id, ...rest }, ref) => {
    const tid = id || rest.name;
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={tid} className="block text-sm font-medium text-ink-600 mb-1.5">
            {label}
          </label>
        )}
        <textarea
          ref={ref}
          id={tid}
          className={cn(
            'w-full min-h-[96px] px-3.5 py-3 rounded-xl bg-white border text-sm text-ink-700',
            'placeholder:text-ink-300 resize-y transition-colors',
            'border-ivory-300 focus:border-brand-500 focus:shadow-ring',
            error && 'border-red-400 focus:border-red-500',
            className,
          )}
          {...rest}
        />
        {(hint || error) && (
          <p className={cn('mt-1.5 text-xs', error ? 'text-red-600' : 'text-ink-400')}>
            {error ?? hint}
          </p>
        )}
      </div>
    );
  },
);
Textarea.displayName = 'Textarea';
