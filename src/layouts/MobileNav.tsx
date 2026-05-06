import { NavLink } from 'react-router-dom';
import { LayoutDashboard, CalendarDays, PawPrint, Receipt, Menu } from 'lucide-react';
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { MobileDrawer } from './MobileDrawer';

const PRIMARY = [
  { to: '/', label: 'Painel', icon: LayoutDashboard, end: true },
  { to: '/agendamentos', label: 'Agenda', icon: CalendarDays },
  { to: '/pets', label: 'Pets', icon: PawPrint },
  { to: '/financeiro', label: 'Caixa', icon: Receipt },
];

export function MobileNav() {
  const [drawer, setDrawer] = useState(false);

  return (
    <>
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur border-t border-ivory-200 pb-[env(safe-area-inset-bottom)]">
        <div className="grid grid-cols-5 h-16">
          {PRIMARY.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center justify-center gap-1 text-[11px] font-medium transition-colors',
                  isActive ? 'text-brand-700' : 'text-ink-400 hover:text-ink-600',
                )
              }
            >
              <item.icon size={20} strokeWidth={1.75} />
              {item.label}
            </NavLink>
          ))}
          <button
            onClick={() => setDrawer(true)}
            className="flex flex-col items-center justify-center gap-1 text-[11px] font-medium text-ink-400 hover:text-ink-600"
          >
            <Menu size={20} strokeWidth={1.75} />
            Mais
          </button>
        </div>
      </nav>
      <MobileDrawer open={drawer} onClose={() => setDrawer(false)} />
    </>
  );
}
