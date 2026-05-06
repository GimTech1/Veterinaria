import { forwardRef, type SelectHTMLAttributes } from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  hint?: string;
  error?: string;
  options: { value: string; label: string }[];
  placeholder?: string;
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, label, hint, error, options, placeholder, id, ...rest }, ref) => {
    const sid = id || rest.name;
    return (
      <div className="w-full">
        {label && (
          <label htmlFor={sid} className="block text-sm font-medium text-ink-600 mb-1.5">
            {label}
          </label>
        )}
        <div
          className={cn(
            'relative flex items-center h-11 px-3.5 rounded-xl bg-white border transition-colors',
            'border-ivory-300 focus-within:border-brand-500 focus-within:shadow-ring',
            error && 'border-red-400 focus-within:border-red-500',
          )}
        >
          <select
            ref={ref}
            id={sid}
            className={cn(
              'w-full bg-transparent appearance-none text-sm text-ink-700 pr-7 cursor-pointer',
              !rest.value && 'text-ink-400',
              className,
            )}
            {...rest}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown size={16} className="text-ink-300 absolute right-3 pointer-events-none" />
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
Select.displayName = 'Select';
