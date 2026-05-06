import { Link, NavLink } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  PawPrint,
  Stethoscope,
  Syringe,
  Boxes,
  Scissors,
  Receipt,
  Settings,
  PanelLeftClose,
  PanelLeft,
  ChevronUp,
  LogOut,
  User as UserIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Tooltip } from '@/components/ui/Tooltip';
import { Avatar } from '@/components/ui/Avatar';
import { useAuth } from '@/features/auth/AuthContext';
import { useSidebarState } from './sidebarState';

interface NavItem {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  end?: boolean;
}

interface NavSection {
  label: string;
  items: NavItem[];
}

const SECTIONS: NavSection[] = [
  {
    label: 'Atendimento',
    items: [
      { to: '/',             label: 'Painel',  icon: LayoutDashboard, end: true },
      { to: '/agendamentos', label: 'Agenda',  icon: CalendarDays },
    ],
  },
  {
    label: 'Cadastros',
    items: [
      { to: '/tutores', label: 'Tutores', icon: Users },
      { to: '/pets',    label: 'Pets',    icon: PawPrint },
    ],
  },
  {
    label: 'Clínico',
    items: [
      { to: '/prontuarios', label: 'Prontuários', icon: Stethoscope },
      { to: '/vacinas',     label: 'Vacinas',     icon: Syringe },
    ],
  },
  {
    label: 'Catálogo',
    items: [
      { to: '/servicos', label: 'Serviços', icon: Scissors },
      { to: '/estoque',  label: 'Estoque',  icon: Boxes },
    ],
  },
  {
    label: 'Financeiro',
    items: [{ to: '/financeiro', label: 'Financeiro', icon: Receipt }],
  },
  {
    label: 'Sistema',
    items: [{ to: '/configuracoes', label: 'Configurações', icon: Settings }],
  },
];

export function Sidebar() {
  const { collapsed, toggle } = useSidebarState();

  return (
    <aside
      className={cn(
        'hidden lg:flex flex-col bg-white border-r border-cream-200 h-screen sticky top-0',
        'transition-[width] duration-200 ease-out',
        collapsed ? 'w-16' : 'w-64',
      )}
    >
      <div className={cn('px-6 py-6', collapsed && 'px-3')}>
        <Brand collapsed={collapsed} />
      </div>

      <nav className="flex-1 px-3 overflow-y-auto overflow-x-hidden">
        {SECTIONS.map((section, idx) => (
          <div key={section.label} className={idx > 0 ? 'mt-4' : ''}>
            {!collapsed && (
              <p className="px-3 text-[10px] uppercase tracking-widest text-ink-300 font-semibold mb-1">
                {section.label}
              </p>
            )}
            {collapsed && idx > 0 && <div className="mx-2 h-px bg-cream-200 mb-2" />}
            <div className="space-y-0.5">
              {section.items.map((item) => {
                const link = (
                  <NavLink
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) =>
                      cn(
                        'flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium transition-all',
                        collapsed && 'justify-center px-0',
                        isActive
                          ? 'bg-brand-600 text-white shadow-soft'
                          : 'text-ink-500 hover:text-ink-700 hover:bg-cream-100',
                      )
                    }
                  >
                    <item.icon size={17} strokeWidth={1.75} className="flex-shrink-0" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </NavLink>
                );
                return collapsed ? (
                  <Tooltip key={item.to} content={item.label} side="right">
                    {link}
                  </Tooltip>
                ) : (
                  <span key={item.to}>{link}</span>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <div className={cn('p-3 border-t border-cream-200 space-y-2', collapsed && 'p-2')}>
        <UserCard collapsed={collapsed} />
        <Tooltip
          content={collapsed ? 'Expandir sidebar' : 'Recolher sidebar'}
          shortcut="⌘B"
          side="right"
        >
          <button
            onClick={toggle}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors',
              'text-ink-400 hover:text-ink-700 hover:bg-cream-100',
              collapsed && 'justify-center px-0',
            )}
            aria-label={collapsed ? 'Expandir sidebar' : 'Recolher sidebar'}
          >
            {collapsed ? <PanelLeft size={15} /> : <PanelLeftClose size={15} />}
            {!collapsed && <span>Recolher</span>}
          </button>
        </Tooltip>
      </div>
    </aside>
  );
}

function UserCard({ collapsed }: { collapsed: boolean }) {
  const { profile, session, signOut } = useAuth();
  const [open, setOpen] = useState(false);

  if (collapsed) {
    return (
      <Tooltip content={profile?.full_name ?? 'Perfil'} side="right">
        <Link
          to="/configuracoes"
          className="flex justify-center p-1 rounded-xl hover:bg-cream-100 transition-colors"
        >
          <Avatar src={profile?.avatar_url} name={profile?.full_name} size="sm" />
        </Link>
      </Tooltip>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="w-full flex items-center gap-2.5 p-2 rounded-xl hover:bg-cream-100 transition-colors text-left"
      >
        <Avatar src={profile?.avatar_url} name={profile?.full_name} size="sm" />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-ink-700 truncate leading-tight">
            {profile?.full_name?.split(' ')[0] ?? '...'}
          </p>
          <p className="text-[11px] text-ink-400 truncate capitalize leading-tight">
            {profile?.role}
          </p>
        </div>
        <ChevronUp
          size={14}
          className={cn(
            'text-ink-300 transition-transform flex-shrink-0',
            !open && 'rotate-180',
          )}
        />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute bottom-full left-0 right-0 mb-1 bg-white border border-cream-200 rounded-2xl shadow-lift py-1.5 z-40 animate-fade-in">
            <div className="px-3 py-2 border-b border-cream-200">
              <p className="text-xs text-ink-400 truncate">{session?.user.email}</p>
            </div>
            <Link
              to="/configuracoes"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-3 py-2 text-sm text-ink-600 hover:bg-cream-100"
            >
              <UserIcon size={14} /> Meu perfil
            </Link>
            <Link
              to="/configuracoes"
              onClick={() => setOpen(false)}
              className="flex items-center gap-2 px-3 py-2 text-sm text-ink-600 hover:bg-cream-100"
            >
              <Settings size={14} /> Configurações
            </Link>
            <div className="my-1 mx-3 h-px bg-cream-200" />
            <button
              onClick={() => {
                setOpen(false);
                signOut();
              }}
              className="w-full text-left flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
            >
              <LogOut size={14} /> Sair
            </button>
          </div>
        </>
      )}
    </div>
  );
}

export function Brand({ collapsed = false }: { collapsed?: boolean }) {
  return (
    <div className={cn('flex items-center gap-2.5', collapsed && 'justify-center')}>
      <div className="relative h-9 w-9 rounded-xl bg-brand-600 flex items-center justify-center text-sun-300 flex-shrink-0">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
          <path d="M8 10c1.1 0 2-1 2-2.3S9.1 5.5 8 5.5s-2 1-2 2.2S6.9 10 8 10Zm8 0c1.1 0 2-1 2-2.3S17.1 5.5 16 5.5s-2 1-2 2.2 1 2.3 2 2.3ZM4.5 13.5c1 0 1.8-.95 1.8-2.1S5.5 9.3 4.5 9.3s-1.8.95-1.8 2.1.8 2.1 1.8 2.1Zm15 0c1 0 1.8-.95 1.8-2.1s-.8-2.1-1.8-2.1-1.8.95-1.8 2.1.8 2.1 1.8 2.1ZM12 14.4c-2.8 0-4.8 1.9-4.8 3.5 0 1.2 1 2.1 2.2 2.1.8 0 1.6-.4 2.6-.4s1.8.4 2.6.4c1.2 0 2.2-.9 2.2-2.1 0-1.6-2-3.5-4.8-3.5Z" />
        </svg>
        <span
          className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-sky-400 ring-2 ring-white"
          aria-hidden
        />
      </div>
      {!collapsed && (
        <div className="overflow-hidden">
          <p className="font-display text-lg font-semibold leading-none truncate">PetLuxe</p>
          <p className="text-[10px] uppercase tracking-widest opacity-60 mt-0.5 truncate">
            Clínica & Pet Shop
          </p>
        </div>
      )}
    </div>
  );
}
