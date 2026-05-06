import type { ReactNode } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

type Accent = 'brand' | 'sky' | 'sun' | 'neutral'
  // aliases para compat com referências antigas no codebase
  | 'coral' | 'butter' | 'berry';

interface StatCardProps {
  label: string;
  value: ReactNode;
  hint?: string;
  delta?: { value: number; positive?: boolean };
  accent?: Accent;
}

const accents: Record<Accent, string> = {
  brand:   'before:bg-brand-600',
  sky:     'before:bg-sky-400',
  sun:     'before:bg-sun-400',
  neutral: 'before:bg-ink-300',
  // aliases
  coral:   'before:bg-brand-600',
  butter:  'before:bg-sun-400',
  berry:   'before:bg-brand-300',
};

export function StatCard({ label, value, hint, delta, accent = 'brand' }: StatCardProps) {
  return (
    <div
      className={cn(
        'relative surface shadow-soft p-5 overflow-hidden animate-fade-in transition-all',
        'hover:-translate-y-0.5 hover:shadow-lift',
        'before:absolute before:left-0 before:top-5 before:bottom-5 before:w-1 before:rounded-full',
        accents[accent],
      )}
    >
      <p className="text-[11px] uppercase tracking-wider text-ink-400 font-medium">{label}</p>
      <p className="heading-display text-3xl mt-2 tabular-nums">{value}</p>
      <div className="mt-2 flex items-center gap-2 min-h-[18px]">
        {delta && (
          <span
            className={cn(
              'inline-flex items-center gap-1 text-xs font-medium',
              delta.positive ? 'text-sky-700' : 'text-red-600',
            )}
          >
            {delta.positive ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
            {Math.abs(delta.value)}%
          </span>
        )}
        {hint && <span className="text-xs text-ink-400 truncate">{hint}</span>}
      </div>
    </div>
  );
}
