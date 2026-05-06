import { Search } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Brand } from './Sidebar';
import { CommandPalette } from './CommandPalette';
import { NotificationsMenu } from './NotificationsMenu';

export function Topbar() {
  const [paletteOpen, setPaletteOpen] = useState(false);

  // Atalho global Cmd/Ctrl + K
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <>
      <header className="sticky top-0 z-30 bg-cream-50/85 backdrop-blur border-b border-cream-200">
        <div className="flex items-center gap-3 px-4 sm:px-6 h-16">
          <div className="lg:hidden">
            <Brand />
          </div>

          <div className="hidden md:flex items-center flex-1 max-w-xl">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              className="flex items-center gap-2 w-full h-10 px-3.5 bg-white rounded-xl border border-cream-200 hover:border-brand-400 transition-colors text-left"
            >
              <Search size={16} className="text-ink-300" />
              <span className="flex-1 text-sm text-ink-300">
                Buscar pets, tutores, agendamentos…
              </span>
              <kbd className="hidden lg:inline-flex h-5 px-1.5 text-[10px] font-medium bg-cream-100 text-ink-400 rounded border border-cream-200">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex-1 md:hidden" />

          {/* Mobile: ícone de busca compacto */}
          <button
            type="button"
            onClick={() => setPaletteOpen(true)}
            aria-label="Buscar"
            className="md:hidden h-10 w-10 rounded-xl flex items-center justify-center text-ink-500 hover:text-ink-700 hover:bg-cream-100 transition-colors"
          >
            <Search size={18} strokeWidth={1.75} />
          </button>

          <NotificationsMenu />
        </div>
      </header>

      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} />
    </>
  );
}
