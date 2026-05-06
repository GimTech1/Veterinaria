import { useEffect, useState } from 'react';
import { HelpCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { cn } from '@/lib/utils';

export function Footer() {
  const [status, setStatus] = useState<'connecting' | 'connected' | 'offline'>('connecting');

  useEffect(() => {
    let cancelled = false;

    const check = async () => {
      try {
        // Pinga uma tabela leve só pra confirmar que o cliente alcança o backend
        const { error } = await supabase
          .from('clinic_settings')
          .select('id', { head: true, count: 'exact' });
        if (cancelled) return;
        setStatus(error ? 'offline' : 'connected');
      } catch {
        if (!cancelled) setStatus('offline');
      }
    };

    check();
    const id = window.setInterval(check, 60_000); // re-check a cada 1 min
    return () => {
      cancelled = true;
      window.clearInterval(id);
    };
  }, []);

  const dotClass =
    status === 'connected'
      ? 'bg-sky-400'
      : status === 'offline'
        ? 'bg-red-400'
        : 'bg-ink-300';

  const label =
    status === 'connected' ? 'Conectado' : status === 'offline' ? 'Offline' : 'Conectando…';

  return (
    <footer className="border-t border-cream-200 bg-cream-50/50 print:hidden">
      <div className="px-4 sm:px-6 lg:px-8 py-3 max-w-[1500px] w-full mx-auto flex items-center justify-between gap-3 text-xs text-ink-400">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            {status === 'connected' && (
              <span className="absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-50 animate-ping" />
            )}
            <span className={cn('relative inline-flex rounded-full h-2 w-2', dotClass)} />
          </span>
          <span>{label}</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="tabular-nums text-ink-300">v0.1.0</span>
          <a
            href="https://github.com/anthropics/claude-code/issues"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 hover:text-ink-700 transition-colors"
          >
            <HelpCircle size={12} /> Ajuda
          </a>
        </div>
      </div>
    </footer>
  );
}
