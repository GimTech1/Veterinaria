import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import {
  Search,
  PawPrint,
  Users,
  CalendarDays,
  Plus,
  ShoppingBag,
  ArrowRight,
} from 'lucide-react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Avatar } from '@/components/ui/Avatar';
import { petService } from '@/features/pets/api';
import { tutorService } from '@/features/tutors/api';
import { appointmentService } from '@/features/appointments/api';
import { SPECIES_LABEL } from '@/lib/constants';

interface Props {
  open: boolean;
  onClose: () => void;
}

interface CommandItem {
  id: string;
  label: string;
  hint?: string;
  group: 'Atalhos' | 'Pets' | 'Tutores' | 'Agenda';
  icon: React.ReactNode;
  to: string;
}

export function CommandPalette({ open, onClose }: Props) {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const { data: pets = [] } = useQuery({
    queryKey: ['pets', 'all'],
    queryFn: () => petService.list(),
    enabled: open,
  });
  const { data: tutors = [] } = useQuery({
    queryKey: ['tutors', 'all'],
    queryFn: () => tutorService.list(),
    enabled: open,
  });
  const { data: appts = [] } = useQuery({
    queryKey: ['appointments', 'upcoming-cmd'],
    queryFn: () => appointmentService.upcoming(20),
    enabled: open,
  });

  // Reset ao abrir
  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  // Atalhos rápidos sempre presentes
  const shortcuts: CommandItem[] = [
    {
      id: 'shortcut-new-appt',
      label: 'Novo agendamento',
      group: 'Atalhos',
      icon: <Plus size={16} />,
      to: '/agendamentos',
    },
    {
      id: 'shortcut-new-sale',
      label: 'Nova venda no PDV',
      group: 'Atalhos',
      icon: <ShoppingBag size={16} />,
      to: '/financeiro/nova-venda',
    },
    {
      id: 'shortcut-new-pet',
      label: 'Cadastrar pet',
      group: 'Atalhos',
      icon: <PawPrint size={16} />,
      to: '/pets',
    },
    {
      id: 'shortcut-new-tutor',
      label: 'Cadastrar tutor',
      group: 'Atalhos',
      icon: <Users size={16} />,
      to: '/tutores',
    },
  ];

  const items = useMemo<CommandItem[]>(() => {
    const q = query.trim().toLowerCase();
    const all: CommandItem[] = [...shortcuts];

    pets.forEach((p) => {
      all.push({
        id: `pet-${p.id}`,
        label: p.name,
        hint: `${SPECIES_LABEL[p.species]}${p.tutor?.full_name ? ` • ${p.tutor.full_name}` : ''}`,
        group: 'Pets',
        icon: <Avatar src={p.photo_url} name={p.name} size="xs" />,
        to: `/pets/${p.id}`,
      });
    });

    tutors.forEach((t) => {
      all.push({
        id: `tutor-${t.id}`,
        label: t.full_name,
        hint: t.phone,
        group: 'Tutores',
        icon: <Users size={14} />,
        to: `/tutores/${t.id}`,
      });
    });

    appts.forEach((a) => {
      all.push({
        id: `appt-${a.id}`,
        label: `${a.pet_name} · ${format(new Date(a.scheduled_at), "dd 'de' MMM 'às' HH:mm", { locale: ptBR })}`,
        hint: a.tutor_name,
        group: 'Agenda',
        icon: <CalendarDays size={14} />,
        to: '/agendamentos',
      });
    });

    if (!q) {
      // Limita atalhos + 5 de cada grupo
      const grouped: CommandItem[] = [];
      const groups: CommandItem['group'][] = ['Atalhos', 'Pets', 'Tutores', 'Agenda'];
      for (const g of groups) {
        const limit = g === 'Atalhos' ? Infinity : 5;
        const filtered = all.filter((it) => it.group === g).slice(0, limit);
        grouped.push(...filtered);
      }
      return grouped;
    }

    return all.filter((it) =>
      [it.label, it.hint ?? '']
        .join(' ')
        .toLowerCase()
        .includes(q),
    );
  }, [query, pets, tutors, appts]);

  // Reset active index quando lista muda
  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  // Atalhos de teclado
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, items.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const item = items[activeIndex];
        if (item) {
          navigate(item.to);
          onClose();
        }
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, activeIndex, items, navigate, onClose]);

  if (!open) return null;

  // Agrupa pra render
  const grouped: { group: string; items: CommandItem[] }[] = [];
  for (const item of items) {
    const existing = grouped.find((g) => g.group === item.group);
    if (existing) existing.items.push(item);
    else grouped.push({ group: item.group, items: [item] });
  }

  let cursor = 0;

  return (
    <div className="fixed inset-0 z-[60] flex items-start justify-center pt-[10vh] px-4">
      <div
        className="absolute inset-0 bg-brand-900/40 backdrop-blur-md animate-[fade-in_180ms_ease-out]"
        onClick={onClose}
        aria-hidden
      />
      <div
        role="dialog"
        aria-modal
        className={cn(
          'relative w-full max-w-xl bg-white rounded-3xl shadow-lift',
          'border border-white/60 ring-1 ring-ink-700/5',
          'animate-[pop-in_220ms_cubic-bezier(0.34,1.56,0.64,1)]',
          'flex flex-col max-h-[70vh] overflow-hidden',
        )}
      >
        <div className="flex items-center gap-3 px-5 py-4 border-b border-cream-200">
          <Search size={18} className="text-ink-300 flex-shrink-0" />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar pets, tutores, agendamentos…"
            className="flex-1 bg-transparent text-base text-ink-700 placeholder:text-ink-300 outline-none"
          />
          <kbd className="hidden sm:inline-flex h-6 px-2 text-[10px] font-medium bg-cream-100 text-ink-400 rounded border border-cream-200">
            ESC
          </kbd>
        </div>

        <div className="flex-1 overflow-y-auto py-2">
          {items.length === 0 ? (
            <p className="text-sm text-ink-400 text-center py-10">
              Nada encontrado para "{query}".
            </p>
          ) : (
            grouped.map(({ group, items: groupItems }) => (
              <div key={group} className="mb-1">
                <p className="px-5 py-1.5 text-[10px] uppercase tracking-widest text-ink-400 font-medium">
                  {group}
                </p>
                {groupItems.map((it) => {
                  const idx = cursor++;
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={it.id}
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={() => {
                        navigate(it.to);
                        onClose();
                      }}
                      className={cn(
                        'w-full flex items-center gap-3 px-5 py-2.5 text-left transition-colors',
                        isActive ? 'bg-cream-100' : 'bg-transparent',
                      )}
                    >
                      <span className="text-ink-400 flex-shrink-0">{it.icon}</span>
                      <span className="flex-1 min-w-0">
                        <span className="block text-sm font-medium text-ink-700 truncate">
                          {it.label}
                        </span>
                        {it.hint && (
                          <span className="block text-xs text-ink-400 truncate">{it.hint}</span>
                        )}
                      </span>
                      {isActive && (
                        <ArrowRight size={14} className="text-ink-400 flex-shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>

        <div className="px-5 py-2 border-t border-cream-200 text-[11px] text-ink-400 flex items-center gap-4">
          <span className="inline-flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-cream-100 rounded">↑↓</kbd> navegar
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-cream-100 rounded">↵</kbd> abrir
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="px-1.5 py-0.5 bg-cream-100 rounded">esc</kbd> fechar
          </span>
        </div>
      </div>
    </div>
  );
}
