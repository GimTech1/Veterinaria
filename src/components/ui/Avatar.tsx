import { useState } from 'react';
import { cn, getInitials } from '@/lib/utils';

interface AvatarProps {
  src?: string | null;
  name?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  ring?: boolean;
}

const sizes = {
  xs: 'h-6 w-6 text-[10px]',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-20 w-20 text-lg',
};

// Paleta para fallback: combina com brand (terracotta) + sky + sun
const fallbackPalette = [
  'bg-brand-100 text-brand-700',
  'bg-sky-100 text-sky-700',
  'bg-sun-100 text-sun-700',
  'bg-cream-200 text-ink-500',
  'bg-brand-50 text-brand-700',
];

function pickFallback(name: string | null | undefined): string {
  if (!name) return fallbackPalette[0];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) | 0;
  }
  return fallbackPalette[Math.abs(hash) % fallbackPalette.length];
}

export function Avatar({ src, name, size = 'md', className, ring }: AvatarProps) {
  const [errored, setErrored] = useState(false);
  const showImage = src && !errored;
  const fallback = pickFallback(name);

  return (
    <div
      className={cn(
        'relative inline-flex items-center justify-center rounded-full overflow-hidden flex-shrink-0',
        'font-semibold transition-transform',
        !showImage && fallback,
        ring && 'ring-2 ring-white shadow-soft',
        sizes[size],
        className,
      )}
    >
      {showImage ? (
        <img
          src={src}
          alt={name ?? 'avatar'}
          className="h-full w-full object-cover"
          onError={() => setErrored(true)}
        />
      ) : (
        <span>{getInitials(name)}</span>
      )}
    </div>
  );
}
