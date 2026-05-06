import { Link, NavLink } from 'react-router-dom';
import {
  Users,
  Stethoscope,
  Syringe,
  Boxes,
  Scissors,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import { useAuth } from '@/features/auth/AuthContext';
import { Brand } from './Sidebar';

const ITEMS = [
  { to: '/tutores',       label: 'Tutores',       icon: Users },
  { to: '/prontuarios',   label: 'Prontuários',   icon: Stethoscope },
  { to: '/vacinas',       label: 'Vacinas',       icon: Syringe },
  { to: '/servicos',      label: 'Serviços',      icon: Scissors },
  { to: '/estoque',       label: 'Estoque',       icon: Boxes },
  { to: '/configuracoes', label: 'Configurações', icon: Settings },
];

interface MobileDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function MobileDrawer({ open, onClose }: MobileDrawerProps) {
  const { profile, session, signOut } = useAuth();

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-brand-900/40 backdrop-blur-md" onClick={onClose} />
      <div className="absolute right-0 top-0 bottom-0 w-72 max-w-[85vw] bg-white shadow-lift animate-fade-in flex flex-col">
        <div className="flex items-center justify-between px-5 py-5 border-b border-cream-200">
          <Brand />
          <button
            onClick={onClose}
            className="text-ink-400 hover:text-ink-700 p-1.5 rounded-lg hover:bg-cream-100"
          >
            <X size={18} />
          </button>
        </div>

        {profile && (
          <Link
            to="/configuracoes"
            onClick={onClose}
            className="flex items-center gap-3 px-5 py-4 border-b border-cream-200 hover:bg-cream-100 transition-colors"
          >
            <Avatar src={profile.avatar_url} name={profile.full_name} size="md" />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-ink-700 truncate">{profile.full_name}</p>
              <p className="text-xs text-ink-400 truncate">{session?.user.email}</p>
            </div>
          </Link>
        )}

        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
          {ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={onClose}
              className={({ isActive }) =>
                cn(
                  'flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-brand-600 text-white'
                    : 'text-ink-500 hover:text-ink-700 hover:bg-cream-100',
                )
              }
            >
              <item.icon size={18} strokeWidth={1.75} />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-cream-200">
          <button
            onClick={() => {
              onClose();
              signOut();
            }}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-colors"
          >
            <LogOut size={16} /> Sair
          </button>
        </div>
      </div>
    </div>
  );
}
