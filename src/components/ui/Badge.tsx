import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

type Tone =
  | 'neutral'
  | 'info'      // ciano (alias de sky)
  | 'success'   // ciano (sem verde explícito)
  | 'warning'   // mustard
  | 'danger'    // vermelho
  | 'brand'    // terracotta
  | 'sky'
  | 'sun'
  // ── aliases para classes antigas no codebase ──
  | 'gold'
  | 'coral'
  | 'butter'
  | 'berry';

const tones: Record<Tone, string> = {
  neutral: 'bg-cream-200 text-ink-500',
  brand:   'bg-brand-50 text-brand-700',
  info:    'bg-sky-50 text-sky-700',
  success: 'bg-sky-50 text-sky-700',
  warning: 'bg-sun-100 text-sun-700',
  danger:  'bg-red-50 text-red-700',
  sky:     'bg-sky-100 text-sky-700',
  sun:     'bg-sun-100 text-sun-700',
  // aliases
  gold:    'bg-brand-50 text-brand-700',
  coral:   'bg-brand-50 text-brand-700',
  butter:  'bg-sun-100 text-sun-700',
  berry:   'bg-brand-50 text-brand-700',
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
  children: ReactNode;
  dot?: boolean;
}

export function Badge({ tone = 'neutral', dot, className, children, ...rest }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap',
        tones[tone],
        className,
      )}
      {...rest}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
