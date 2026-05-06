import { useMemo, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { addDays, format, isSameDay, startOfWeek, endOfDay, startOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Phone,
  Calendar as CalIcon,
  Stethoscope,
  MoreHorizontal,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { FloatingActionButton } from '@/components/ui/FloatingActionButton';
import { appointmentService } from '@/features/appointments/api';
import {
  APPOINTMENT_STATUS_LABEL,
  APPOINTMENT_STATUS_TONE,
  APPOINTMENT_TYPE_LABEL,
  APPOINTMENT_TYPE_TONE,
  SPECIES_LABEL,
} from '@/lib/constants';
import type { AppointmentFull, AppointmentStatus } from '@/types';
import { cn, formatPhone } from '@/lib/utils';
import { AppointmentForm } from './AppointmentForm';
import { MedicalRecordForm } from '@/features/medical-records/MedicalRecordForm';

export function AppointmentsPage() {
  const [anchor, setAnchor] = useState(new Date());
  const [open, setOpen] = useState(false);

  const weekStart = useMemo(() => startOfWeek(anchor, { weekStartsOn: 1 }), [anchor]);
  const weekDays = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart],
  );

  const { data: appointments = [], isLoading } = useQuery({
    queryKey: ['appointments', 'week', weekStart.toISOString()],
    queryFn: () =>
      appointmentService.list(
        startOfDay(weekStart).toISOString(),
        endOfDay(addDays(weekStart, 6)).toISOString(),
      ),
  });

  const [selectedDay, setSelectedDay] = useState(new Date());

  const dayAppointments = useMemo(
    () =>
      appointments
        .filter((a) => isSameDay(new Date(a.scheduled_at), selectedDay))
        .sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime()),
    [appointments, selectedDay],
  );

  return (
    <div>
      <PageHeader
        title="Agenda"
        description="Visualize, agende e acompanhe os atendimentos da semana."
        action={
          <Button leftIcon={<Plus size={16} />} onClick={() => setOpen(true)}>
            Novo agendamento
          </Button>
        }
      />

      <Card className="p-3 mb-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <p className="text-xs uppercase tracking-widest text-ink-400">Semana de</p>
            <p className="font-display text-lg text-ink-700">
              {format(weekStart, "dd 'de' MMM", { locale: ptBR })} —{' '}
              {format(addDays(weekStart, 6), "dd 'de' MMM, yyyy", { locale: ptBR })}
            </p>
          </div>
          <div className="flex gap-1">
            <Button variant="outline" size="icon" onClick={() => setAnchor(addDays(anchor, -7))}>
              <ChevronLeft size={16} />
            </Button>
            <Button variant="outline" size="sm" onClick={() => { setAnchor(new Date()); setSelectedDay(new Date()); }}>
              Hoje
            </Button>
            <Button variant="outline" size="icon" onClick={() => setAnchor(addDays(anchor, 7))}>
              <ChevronRight size={16} />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-1.5">
          {weekDays.map((day) => {
            const dayItems = appointments.filter((a) => isSameDay(new Date(a.scheduled_at), day));
            const isSelected = isSameDay(day, selectedDay);
            const isToday = isSameDay(day, new Date());
            return (
              <button
                key={day.toISOString()}
                onClick={() => setSelectedDay(day)}
                className={cn(
                  'p-2 sm:p-3 rounded-xl border text-left transition-all',
                  isSelected
                    ? 'bg-brand-700 border-brand-700 text-ivory-50 shadow-soft'
                    : 'bg-white border-ivory-200 hover:border-brand-300',
                )}
              >
                <p className={cn('text-[10px] uppercase tracking-wider', isSelected ? 'text-ivory-200' : 'text-ink-400')}>
                  {format(day, 'EEE', { locale: ptBR })}
                </p>
                <p
                  className={cn(
                    'font-display text-xl mt-0.5',
                    isSelected ? 'text-ivory-50' : isToday ? 'text-gold-600' : 'text-ink-700',
                  )}
                >
                  {format(day, 'dd')}
                </p>
                {dayItems.length > 0 && (
                  <p className={cn('text-[10px] mt-1', isSelected ? 'text-gold-300' : 'text-ink-400')}>
                    {dayItems.length} agend.
                  </p>
                )}
              </button>
            );
          })}
        </div>
      </Card>

      <DayList day={selectedDay} appointments={dayAppointments} loading={isLoading} onAdd={() => setOpen(true)} />

      <AppointmentForm open={open} onClose={() => setOpen(false)} defaultDate={selectedDay} />

      <FloatingActionButton
        icon={<Plus size={24} strokeWidth={2} />}
        label="Novo agendamento"
        onClick={() => setOpen(true)}
      />
    </div>
  );
}

function DayList({
  day,
  appointments,
  loading,
  onAdd,
}: {
  day: Date;
  appointments: AppointmentFull[];
  loading: boolean;
  onAdd: () => void;
}) {
  const qc = useQueryClient();
  const [attending, setAttending] = useState<AppointmentFull | null>(null);

  const setStatusMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: AppointmentStatus }) =>
      appointmentService.setStatus(id, status),
    // Optimistic: aplica na cache antes do servidor responder
    onMutate: async ({ id, status }) => {
      await qc.cancelQueries({ queryKey: ['appointments'] });
      const snapshot = qc.getQueriesData<AppointmentFull[]>({ queryKey: ['appointments'] });
      qc.setQueriesData<AppointmentFull[]>({ queryKey: ['appointments'] }, (prev) =>
        prev?.map((a) => (a.id === id ? { ...a, status } : a)) ?? prev,
      );
      return { snapshot };
    },
    onError: (_err, _vars, ctx) => {
      // rollback
      ctx?.snapshot.forEach(([key, value]) => qc.setQueryData(key, value));
      toast.error('Não consegui atualizar — desfeito.');
    },
    onSuccess: () => {
      toast.success('Status atualizado.');
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ['appointments'] });
    },
  });

  if (loading) {
    return (
      <Card className="p-6 space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="skeleton h-16 rounded-xl" />
        ))}
      </Card>
    );
  }

  if (appointments.length === 0) {
    const isToday = day.toDateString() === new Date().toDateString();
    return (
      <Card>
        <EmptyState
          illustration={<CalIcon size={36} />}
          title={
            isToday
              ? 'Hoje tá leve, sem atendimentos'
              : `Sem nada marcado em ${format(day, "dd 'de' MMMM", { locale: ptBR })}`
          }
          description={
            isToday
              ? 'Bom momento pra ligar pros pets atrasados ou organizar o estoque.'
              : 'Quer marcar alguém pra esse dia?'
          }
          action={
            <Button leftIcon={<Plus size={16} />} onClick={onAdd}>
              Marcar atendimento
            </Button>
          }
        />
      </Card>
    );
  }

  return (
    <Card>
      <ul className="divide-y divide-ivory-200">
        {appointments.map((a) => (
          <li key={a.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex items-center gap-2 sm:w-24 flex-shrink-0">
              <div className="text-2xl font-display text-brand-700">
                {format(new Date(a.scheduled_at), 'HH:mm')}
              </div>
              <span className="text-xs text-ink-400">{a.duration_minutes}min</span>
            </div>
            <div className="flex-1 flex items-center gap-3 min-w-0">
              <Avatar src={a.pet_photo_url} name={a.pet_name} size="md" />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="font-medium text-ink-700 truncate">{a.pet_name}</p>
                  <Badge tone={APPOINTMENT_TYPE_TONE[a.type]}>
                    {APPOINTMENT_TYPE_LABEL[a.type]}
                  </Badge>
                </div>
                <p className="text-xs text-ink-400 truncate">
                  {SPECIES_LABEL[a.pet_species]} • {a.tutor_name} •{' '}
                  <span className="inline-flex items-center gap-1">
                    <Phone size={11} /> {formatPhone(a.tutor_phone)}
                  </span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              <Badge tone={APPOINTMENT_STATUS_TONE[a.status]} dot>
                {APPOINTMENT_STATUS_LABEL[a.status]}
              </Badge>
              {a.status !== 'concluido' && a.status !== 'cancelado' && (
                <Button
                  size="sm"
                  variant="outline"
                  leftIcon={<Stethoscope size={14} />}
                  onClick={() => setAttending(a)}
                >
                  Atender
                </Button>
              )}
              <StatusMenu
                current={a.status}
                onChange={(s) => setStatusMut.mutate({ id: a.id, status: s })}
              />
            </div>
          </li>
        ))}
      </ul>

      <MedicalRecordForm
        open={!!attending}
        onClose={() => setAttending(null)}
        appointment={attending}
      />
    </Card>
  );
}

function StatusMenu({
  current,
  onChange,
}: {
  current: AppointmentStatus;
  onChange: (s: AppointmentStatus) => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="h-9 w-9 rounded-xl border border-cream-300 text-ink-500 hover:text-ink-700 hover:bg-cream-100 flex items-center justify-center transition-colors"
        aria-label="Mudar status"
      >
        <MoreHorizontal size={16} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
          <div className="absolute right-0 mt-2 w-52 bg-white border border-cream-200 rounded-2xl shadow-lift py-1.5 z-30 animate-fade-in">
            <p className="px-3 py-1.5 text-[10px] uppercase tracking-widest text-ink-400 font-medium">
              Mudar status
            </p>
            {(Object.keys(APPOINTMENT_STATUS_LABEL) as AppointmentStatus[]).map((value) => {
              const isCurrent = value === current;
              return (
                <button
                  key={value}
                  type="button"
                  disabled={isCurrent}
                  onClick={() => {
                    onChange(value);
                    setOpen(false);
                  }}
                  className={cn(
                    'w-full text-left px-3 py-2 text-sm flex items-center justify-between gap-2',
                    isCurrent
                      ? 'text-ink-300 cursor-default'
                      : 'text-ink-600 hover:bg-cream-100',
                  )}
                >
                  <Badge tone={APPOINTMENT_STATUS_TONE[value]} dot>
                    {APPOINTMENT_STATUS_LABEL[value]}
                  </Badge>
                  {isCurrent && <span className="text-xs text-ink-400">atual</span>}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
