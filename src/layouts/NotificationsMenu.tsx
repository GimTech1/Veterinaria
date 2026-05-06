import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Bell, Syringe, AlertCircle, CalendarClock, Receipt } from 'lucide-react';
import { format, isToday, isPast } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { dashboardService } from '@/features/dashboard/api';
import { vaccineService } from '@/features/vaccines/api';
import { financeService } from '@/features/finance/api';

interface Notification {
  id: string;
  icon: React.ReactNode;
  title: string;
  hint: string;
  to: string;
  tone: 'warn' | 'info' | 'urgent';
  date?: string;
}

export function NotificationsMenu() {
  const [open, setOpen] = useState(false);

  const { data: attention = [] } = useQuery({
    queryKey: ['dashboard', 'attention'],
    queryFn: () => dashboardService.needsAttention(),
  });
  const { data: hero } = useQuery({
    queryKey: ['dashboard', 'hero'],
    queryFn: dashboardService.heroAppointment,
  });
  const { data: upcomingVaccines = [] } = useQuery({
    queryKey: ['vaccines', 'upcoming-30'],
    queryFn: () => vaccineService.upcoming(14),
  });
  const { data: invoices = [] } = useQuery({
    queryKey: ['invoices', { status: 'aberta' }],
    queryFn: () => financeService.list('aberta'),
  });

  const notifications = useMemo<Notification[]>(() => {
    const list: Notification[] = [];

    // Próximo atendimento iminente (próximas 2h)
    if (hero) {
      const minutesUntil = (new Date(hero.scheduled_at).getTime() - Date.now()) / 60_000;
      if (minutesUntil > 0 && minutesUntil < 120) {
        list.push({
          id: `hero-${hero.id}`,
          icon: <CalendarClock size={14} />,
          title: `${hero.pet_name} chega às ${format(new Date(hero.scheduled_at), 'HH:mm')}`,
          hint: `${hero.tutor_name} • ${Math.round(minutesUntil)} min`,
          to: '/agendamentos',
          tone: 'urgent',
        });
      }
    }

    // Vacinas vencidas (atenção)
    attention
      .filter((a) => a.reason === 'vacina_vencida')
      .slice(0, 5)
      .forEach((a) => {
        list.push({
          id: `vac-overdue-${a.pet.id}`,
          icon: <Syringe size={14} />,
          title: `${a.pet.name} com vacina vencida`,
          hint: a.detail,
          to: `/pets/${a.pet.id}`,
          tone: 'warn',
        });
      });

    // Próximos reforços (≤14 dias)
    upcomingVaccines.slice(0, 3).forEach((v) => {
      const pet = v.pet as { id?: string; name?: string } | null;
      if (!v.next_dose_at || !pet?.id) return;
      list.push({
        id: `vac-soon-${v.id}`,
        icon: <Syringe size={14} />,
        title: `Reforço de ${v.name}${pet?.name ? ` para ${pet.name}` : ''}`,
        hint: `Em ${format(new Date(v.next_dose_at), "dd 'de' MMM", { locale: ptBR })}`,
        to: `/pets/${pet.id}`,
        tone: 'info',
      });
    });

    // Faturas vencidas
    invoices
      .filter((i) => i.due_at && isPast(new Date(i.due_at)) && !isToday(new Date(i.due_at)))
      .slice(0, 3)
      .forEach((i) => {
        list.push({
          id: `inv-overdue-${i.id}`,
          icon: <Receipt size={14} />,
          title: `Fatura vencida${i.tutor?.full_name ? ` — ${i.tutor.full_name}` : ''}`,
          hint: `Total ${Number(i.total).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`,
          to: '/financeiro',
          tone: 'warn',
        });
      });

    return list;
  }, [attention, hero, upcomingVaccines, invoices]);

  const unreadCount = notifications.length;

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Notificações"
        className="relative h-10 w-10 rounded-xl flex items-center justify-center text-ink-500 hover:text-ink-700 hover:bg-cream-100 transition-colors"
      >
        <Bell size={18} strokeWidth={1.75} />
        {unreadCount > 0 && (
          <span className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-coral-400 text-white text-[10px] font-semibold flex items-center justify-center ring-2 ring-cream-50">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-2rem)] bg-white border border-cream-200 rounded-2xl shadow-lift z-50 overflow-hidden animate-fade-in">
            <div className="px-4 py-3 border-b border-cream-200 flex items-center justify-between">
              <h3 className="font-semibold text-ink-700 text-sm">Notificações</h3>
              {unreadCount > 0 && (
                <span className="text-xs text-ink-400 tabular-nums">{unreadCount} pendente{unreadCount > 1 ? 's' : ''}</span>
              )}
            </div>
            <div className="max-h-96 overflow-y-auto">
              {notifications.length === 0 ? (
                <div className="px-5 py-10 text-center text-sm text-ink-400">
                  Tudo tranquilo por aqui.
                </div>
              ) : (
                <ul>
                  {notifications.map((n) => (
                    <li key={n.id}>
                      <Link
                        to={n.to}
                        onClick={() => setOpen(false)}
                        className="flex items-start gap-3 px-4 py-3 hover:bg-cream-100 transition-colors border-b border-cream-100 last:border-0"
                      >
                        <span
                          className={cn(
                            'h-7 w-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5',
                            n.tone === 'urgent' && 'bg-coral-100 text-coral-700',
                            n.tone === 'warn' && 'bg-sun-100 text-sun-700',
                            n.tone === 'info' && 'bg-sky-50 text-sky-700',
                          )}
                        >
                          {n.icon}
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-sm text-ink-700 leading-snug">{n.title}</p>
                          <p className="text-xs text-ink-400 mt-0.5 truncate">{n.hint}</p>
                        </div>
                        {n.tone === 'urgent' && (
                          <AlertCircle size={14} className="text-coral-500 flex-shrink-0 mt-1" />
                        )}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
