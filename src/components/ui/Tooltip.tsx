import { useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface TooltipProps {
  content: ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  delay?: number;
  children: ReactNode;
  shortcut?: string;
  disabled?: boolean;
}

const positions: Record<NonNullable<TooltipProps['side']>, string> = {
  top:    'bottom-full left-1/2 -translate-x-1/2 mb-2',
  right:  'left-full top-1/2 -translate-y-1/2 ml-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left:   'right-full top-1/2 -translate-y-1/2 mr-2',
};

export function Tooltip({
  content,
  side = 'right',
  delay = 250,
  children,
  shortcut,
  disabled,
}: TooltipProps) {
  const [show, setShow] = useState(false);
  const [timer, setTimer] = useState<number | null>(null);

  if (disabled) return <>{children}</>;

  const onEnter = () => {
    const id = window.setTimeout(() => setShow(true), delay);
    setTimer(id);
  };
  const onLeave = () => {
    if (timer) {
      clearTimeout(timer);
      setTimer(null);
    }
    setShow(false);
  };

  return (
    <span
      className="relative inline-flex"
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      onFocus={onEnter}
      onBlur={onLeave}
    >
      {children}
      {show && (
        <span
          role="tooltip"
          className={cn(
            'absolute z-50 px-2.5 py-1.5 rounded-lg whitespace-nowrap pointer-events-none',
            'bg-ink-700 text-ivory-50 text-xs font-medium shadow-lift',
            'animate-fade-in flex items-center gap-2',
            positions[side],
          )}
        >
          {content}
          {shortcut && (
            <kbd className="ml-1 px-1.5 py-0.5 rounded bg-ink-600 text-[10px] font-medium">
              {shortcut}
            </kbd>
          )}
        </span>
      )}
    </span>
  );
}
