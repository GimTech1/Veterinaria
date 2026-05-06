import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface FloatingActionButtonProps {
  onClick: () => void;
  icon: ReactNode;
  label: string;
  className?: string;
}

/**
 * FAB visível apenas no mobile (até md). Aparece flutuando bottom-right,
 * acima da bottom nav. Esconde em telas largas (>= md).
 */
export function FloatingActionButton({
  onClick,
  icon,
  label,
  className,
}: FloatingActionButtonProps) {
  return (
    <button
      onClick={onClick}
      aria-label={label}
      className={cn(
        'md:hidden fixed right-5 bottom-[88px] z-30',
        'h-14 w-14 rounded-full bg-brand-600 text-white shadow-lift',
        'flex items-center justify-center',
        'hover:bg-brand-700 active:scale-95 transition-all',
        'animate-pop-in',
        className,
      )}
    >
      {icon}
    </button>
  );
}
