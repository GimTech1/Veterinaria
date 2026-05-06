import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { CalendarDays, Plus, ShoppingBag, AlertTriangle } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { StatCard } from '@/components/ui/StatCard';
import { Card, CardHeader } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { tutorService } from '@/features/tutors/api';
import { petService } from '@/features/pets/api';
import { appointmentService } from '@/features/appointments/api';
import { financeService } from '@/features/finance/api';
import { productService } from '@/features/inventory/api';
import { dashboardService } from '@/features/dashboard/api';
import { useAuth } from '@/features/auth/AuthContext';
import {
  APPOINTMENT_STATUS_LABEL,
  APPOINTMENT_STATUS_TONE,
  APPOINTMENT_TYPE_LABEL,
  SPECIES_LABEL,
} from '@/lib/constants';
import { formatCurrency } from '@/lib/utils';
import { HeroAppointmentCard } from './HeroAppointmentCard';
import { BirthdaysCard } from './BirthdaysCard';
import { AttentionCard } from './AttentionCard';

export function DashboardPage() {
  const { profile } = useAuth();

  const { data: petsCount = 0 } = useQuery({ queryKey: ['pets', 'count'], queryFn: petService.count });
  const { data: tutorsCount = 0 } = useQuery({ queryKey: ['tutors', 'count'], queryFn: tutorService.count });
  const { data: todayCount = 0 } = useQuery({
    queryKey: ['appointments', 'today'],
    queryFn: appointmentService.todayCount,
  });
  const { data: revenue = 0 } = useQuery({
    queryKey: ['finance', 'revenue', 'month'],
    queryFn: financeService.revenueThisMonth,
  });
  const { data: upcoming = [] } = useQuery({
    queryKey: ['appointments', 'upcoming'],
    queryFn: () => appointmentService.upcoming(6),
  });
  const { data: low = [] } = useQuery({
    queryKey: ['products', 'low'],
    queryFn: productService.lowStock,
  });
  const { data: hero } = useQuery({
    queryKey: ['dashboard', 'hero'],
    queryFn: dashboardService.heroAppointment,
  });
  const { data: birthdays = [] } = useQuery({
    queryKey: ['dashboard', 'birthdays'],
    queryFn: () => dashboardService.birthdays(14),
  });
  const { data: attention = [] } = useQuery({
    queryKey: ['dashboard', 'attention'],
    queryFn: () => dashboardService.needsAttention(),
  });

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Bom dia';
    if (h < 18) return 'Boa tarde';
    return 'Boa noite';
  })();

  const subtitle = buildContextualSubtitle({ todayCount, hero, birthdays: birthdays.length });

  return (
    <div>
      <PageHeader
        title={`${greeting}, ${profile?.full_name?.split(' ')[0] ?? ''}`.trim()}
        description={subtitle}
        action={
          <>
            <Link
              to="/financeiro/nova-venda"
              className="inline-flex items-center gap-2 h-10 px-4 text-sm font-medium rounded-xl bg-white border border-cream-300 text-ink-600 hover:border-brand-400 hover:bg-cream-100 transition-all"
            >
              <ShoppingBag size={16} />
              Nova venda
            </Link>
            <Link
              to="/agendamentos"
              className="inline-flex items-center gap-2 h-10 px-4 text-sm font-medium rounded-xl bg-brand-600 text-white hover:bg-brand-700 shadow-soft hover:shadow-lift transition-all"
            >
              <Plus size={16} />
              Novo agendamento
            </Link>
          </>
        }
      />

      {/* Card Herói: próximo atendimento */}
      {hero && (
        <div className="mb-6">
          <HeroAppointmentCard appointment={hero} />
        </div>
      )}

      {/* Stats compactos — 3 colunas, sem ser 4 idênticos */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
        <StatCard label="Atendimentos hoje" value={todayCount} accent="brand" hint="agendados" />
        <StatCard
          label="Receita do mês"
          value={formatCurrency(revenue)}
          accent="sun"
          hint="faturas pagas"
        />
        <StatCard
          label="Cadastrados"
          value={`${petsCount} pets · ${tutorsCount} tutores`}
          accent="sky"
        />
      </div>

      {/* Aniversariantes + Atenção lado a lado */}
      {(birthdays.length > 0 || attention.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mt-6">
          {birthdays.length > 0 ? (
            <BirthdaysCard birthdays={birthdays} />
          ) : (
            <AttentionCard items={attention} />
          )}
          {birthdays.length > 0 && attention.length > 0 && (
            <AttentionCard items={attention} />
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-6">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="Próximos atendimentos"
              description="Agendamentos confirmados e em aberto"
              action={
                <Link to="/agendamentos" className="text-sm text-brand-700 font-medium hover:underline">
                  Ver agenda →
                </Link>
              }
            />
            <div className="px-2 pb-2">
              {upcoming.length === 0 ? (
                <EmptyState
                  illustration={<CalendarDays size={36} />}
                  title="Agenda livre por aqui"
                  description="Bom momento pra mandar lembrete pros pets atrasados — ou só respirar."
                  action={
                    <Link
                      to="/agendamentos"
                      className="inline-flex items-center gap-2 h-10 px-4 text-sm font-medium rounded-xl bg-brand-600 text-white hover:bg-brand-700 shadow-soft transition-all"
                    >
                      <Plus size={16} />
                      Marcar atendimento
                    </Link>
                  }
                />
              ) : (
                <ul className="divide-y divide-cream-200">
                  {upcoming.map((a) => (
                    <li key={a.id}>
                      <Link
                        to="/agendamentos"
                        className="flex items-center gap-4 px-4 py-3.5 hover:bg-cream-100/60 transition-colors rounded-xl"
                      >
                        <Avatar src={a.pet_photo_url} name={a.pet_name} size="md" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-ink-700 truncate">{a.pet_name}</p>
                          <p className="text-xs text-ink-400 truncate">
                            {SPECIES_LABEL[a.pet_species]} • {a.tutor_name} • {APPOINTMENT_TYPE_LABEL[a.type]}
                          </p>
                        </div>
                        <div className="text-right hidden sm:block">
                          <p className="text-sm font-medium tabular-nums text-ink-700">
                            {format(new Date(a.scheduled_at), 'HH:mm')}
                          </p>
                          <p className="text-xs text-ink-400">
                            {format(new Date(a.scheduled_at), "dd 'de' MMM", { locale: ptBR })}
                          </p>
                        </div>
                        <Badge tone={APPOINTMENT_STATUS_TONE[a.status]} dot>
                          {APPOINTMENT_STATUS_LABEL[a.status]}
                        </Badge>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>
        </div>

        <div>
          <Card>
            <CardHeader
              title="Estoque baixo"
              description="Produtos abaixo do mínimo"
              action={
                <Link to="/estoque" className="text-sm text-brand-700 font-medium hover:underline">
                  Ver estoque →
                </Link>
              }
            />
            <div className="px-6 pb-6">
              {low.length === 0 ? (
                <p className="text-sm text-ink-400">
                  Nada repor agora. O estoque tá no controle.
                </p>
              ) : (
                <ul className="space-y-3">
                  {low.slice(0, 6).map((p) => (
                    <li key={p.id} className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ink-700 truncate">{p.name}</p>
                        <p className="text-xs text-ink-400 tabular-nums">
                          {p.stock_qty} {p.unit} • mínimo {p.stock_min}
                        </p>
                      </div>
                      <AlertTriangle size={16} className="text-sun-500 flex-shrink-0" />
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

function buildContextualSubtitle({
  todayCount,
  hero,
  birthdays,
}: {
  todayCount: number;
  hero: { pet_name: string; scheduled_at: string } | null | undefined;
  birthdays: number;
}): string {
  const parts: string[] = [];

  if (todayCount === 0) {
    parts.push('Dia tranquilo por aqui.');
  } else if (todayCount <= 3) {
    parts.push(`${todayCount} atendimento${todayCount > 1 ? 's' : ''} pela frente.`);
  } else if (todayCount <= 7) {
    parts.push(`Dia movimentado — ${todayCount} atendimentos.`);
  } else {
    parts.push(`Dia cheio. ${todayCount} atendimentos.`);
  }

  if (hero) {
    const minUntil = Math.round((new Date(hero.scheduled_at).getTime() - Date.now()) / 60_000);
    if (minUntil > 0 && minUntil < 120) {
      parts.push(`${hero.pet_name} chega em ${minUntil} min.`);
    }
  }

  if (birthdays > 0) {
    parts.push(`${birthdays} aniversariante${birthdays > 1 ? 's' : ''} na semana.`);
  }

  return parts.join(' ');
}
