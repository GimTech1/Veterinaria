import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format, formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import toast from 'react-hot-toast';
import {
  ArrowLeft,
  Pencil,
  Trash2,
  Phone,
  Stethoscope,
  Syringe,
  CalendarPlus,
  AlertTriangle,
} from 'lucide-react';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { StatCard } from '@/components/ui/StatCard';
import { petService } from '@/features/pets/api';
import { patientHistoryService } from '@/features/pets/historyApi';
import { SPECIES_LABEL, SPECIES_ACCENT } from '@/lib/constants';
import { calcAge, formatCurrency, formatPhone } from '@/lib/utils';
import { PetForm } from './PetForm';
import { PatientTimeline } from './PatientTimeline';
import { MedicalRecordForm } from '@/features/medical-records/MedicalRecordForm';
import { AppointmentForm } from '@/features/appointments/AppointmentForm';

type Modal = 'none' | 'edit' | 'record' | 'appointment';

export function PetDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [modal, setModal] = useState<Modal>('none');

  const { data: pet, isLoading } = useQuery({
    queryKey: ['pet', id],
    queryFn: () => petService.get(id),
    enabled: !!id,
  });

  const { data: timeline = [], isLoading: loadingTimeline } = useQuery({
    queryKey: ['patient-history', 'timeline', id],
    queryFn: () => patientHistoryService.timeline(id),
    enabled: !!id,
  });

  const { data: summary } = useQuery({
    queryKey: ['patient-history', 'summary', id],
    queryFn: () => patientHistoryService.summary(id),
    enabled: !!id,
  });

  const removeMut = useMutation({
    mutationFn: () => petService.remove(id),
    onMutate: () => {
      // Navega antes de a rede responder (sensação imediata)
      navigate('/pets');
      toast.success(`${pet?.name ?? 'Pet'} desativado.`);
    },
    onError: () => {
      toast.error('Não consegui desativar — verifique a conexão.');
      navigate(`/pets/${id}`);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ['pets'] });
      qc.invalidateQueries({ queryKey: ['pet', id] });
    },
  });

  if (isLoading || !pet) {
    return (
      <div className="surface p-6 shadow-soft">
        <div className="skeleton h-6 w-1/3 rounded mb-3" />
      </div>
    );
  }

  return (
    <div>
      <nav aria-label="Breadcrumb" className="mb-3">
        <ol className="flex items-center gap-1 text-xs text-ink-400">
          <li>
            <Link to="/pets" className="hover:text-ink-700 transition-colors inline-flex items-center gap-1">
              <ArrowLeft size={12} /> Pets
            </Link>
          </li>
          <li className="flex items-center gap-1">
            <span className="text-ink-300">/</span>
            <span className="text-ink-600 font-medium truncate">{pet.name}</span>
          </li>
        </ol>
      </nav>

      {/* HERO */}
      <div className="surface shadow-soft overflow-hidden mb-6 animate-fade-in">
        <div className="grid grid-cols-1 md:grid-cols-[220px_1fr]">
          {/* Coluna foto */}
          <div className="relative bg-cream-100 aspect-square md:aspect-auto md:min-h-[240px] border-b md:border-b-0 md:border-r border-cream-200">
            <PetPhoto src={pet.photo_url} name={pet.name} />
            <span
              className={`absolute top-3 left-3 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium backdrop-blur-sm bg-white/85 text-ink-700`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${SPECIES_ACCENT[pet.species].dot}`} />
              {SPECIES_LABEL[pet.species]}
            </span>
          </div>

          {/* Coluna conteúdo */}
          <div className="p-6 sm:p-7 flex flex-col gap-5">
            <div className="flex items-start justify-between gap-3">
              <p className="text-[10px] uppercase tracking-[0.18em] text-ink-400 font-medium">
                Paciente
              </p>
              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Pencil size={14} />}
                  onClick={() => setModal('edit')}
                >
                  Editar
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  leftIcon={<Trash2 size={14} />}
                  onClick={() => {
                    if (confirm(`Desativar ${pet.name}?`)) removeMut.mutate();
                  }}
                >
                  Excluir
                </Button>
              </div>
            </div>

            <div>
              <h1 className="font-display text-4xl sm:text-5xl text-ink-700 leading-[1.05] truncate pb-1">
                {pet.name}
              </h1>
              <p className="text-ink-500 mt-1.5 text-sm">
                {pet.breed ?? SPECIES_LABEL[pet.species]}
                {pet.tutor && (
                  <>
                    <span className="mx-2 text-ink-300">·</span>
                    tutor{' '}
                    <Link
                      to={`/tutores/${pet.tutor.id}`}
                      className="text-brand-700 hover:underline font-medium"
                    >
                      {pet.tutor.full_name}
                    </Link>
                  </>
                )}
              </p>
            </div>

            <div className="flex flex-wrap gap-x-10 gap-y-3 mt-auto pt-4 border-t border-cream-200">
              <HeroStat label="Idade" value={calcAge(pet.birth_date)} />
              <HeroStat label="Peso" value={pet.weight_kg ? `${pet.weight_kg} kg` : '—'} />
              <HeroStat
                label="Sexo"
                value={pet.sex === 'male' ? 'Macho' : pet.sex === 'female' ? 'Fêmea' : 'n/d'}
              />
              {pet.microchip && <HeroStat label="Microchip" value={pet.microchip} />}
            </div>

            {pet.allergies && (
              <div className="flex items-start gap-2.5 px-3.5 py-2.5 rounded-xl bg-sun-100/70 border border-sun-200">
                <AlertTriangle size={15} className="text-sun-700 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-ink-700 leading-relaxed">
                  <span className="font-medium">Alergias:</span> {pet.allergies}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Coluna esquerda — ficha do pet */}
        <div className="lg:col-span-1 space-y-4">
          <Card className="overflow-hidden">
            <CardBody className="space-y-3 text-sm">
              <Row icon={<Syringe size={14} />} label="Microchip">
                {pet.microchip ?? '—'}
              </Row>
              <Row icon={<Phone size={14} />} label="Tutor">
                {pet.tutor ? (
                  <Link to={`/tutores/${pet.tutor.id}`} className="text-brand-700 hover:underline">
                    {formatPhone(pet.tutor.phone)}
                  </Link>
                ) : (
                  '—'
                )}
              </Row>
              <div className="flex items-center gap-2 pt-2 flex-wrap">
                {pet.neutered && <Badge tone="info">Castrado(a)</Badge>}
                {pet.color && <Badge>{pet.color}</Badge>}
              </div>
              {pet.observations && (
                <div className="pt-3 border-t border-cream-200">
                  <p className="text-xs uppercase tracking-widest text-ink-400 mb-1">Observações</p>
                  <p className="text-ink-600 leading-relaxed">{pet.observations}</p>
                </div>
              )}
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Ações rápidas" />
            <div className="px-6 pb-6 space-y-2">
              <Button
                className="w-full justify-start"
                leftIcon={<Stethoscope size={16} />}
                onClick={() => setModal('record')}
              >
                Novo prontuário
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                leftIcon={<CalendarPlus size={16} />}
                onClick={() => setModal('appointment')}
              >
                Agendar atendimento
              </Button>
            </div>
          </Card>
        </div>

        {/* Coluna direita — resumo + timeline */}
        <div className="lg:col-span-2 space-y-4">
          {summary && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <StatCard
                label="Atendimentos"
                value={summary.totalVisits}
                accent="brand"
                hint={
                  summary.lastVisitAt
                    ? `último ${formatDistanceToNow(new Date(summary.lastVisitAt), {
                        locale: ptBR,
                        addSuffix: false,
                      })}`
                    : 'sem registros'
                }
              />
              <StatCard
                label="Vacinas"
                value={summary.vaccinesCount}
                accent="coral"
                hint={summary.upcomingDoses ? `${summary.upcomingDoses} reforço(s) próximos` : 'em dia'}
              />
              <StatCard
                label="Total gasto"
                value={formatCurrency(summary.totalSpent)}
                accent="neutral"
                hint={
                  summary.openInvoicesTotal
                    ? `${formatCurrency(summary.openInvoicesTotal)} em aberto`
                    : undefined
                }
              />
              <StatCard
                label="Próximo atend."
                value={
                  summary.upcomingAppointment
                    ? format(new Date(summary.upcomingAppointment.scheduled_at), 'dd/MM HH:mm')
                    : '—'
                }
                accent="brand"
                hint={summary.upcomingAppointment?.tutor_name ?? undefined}
              />
            </div>
          )}

          {summary && summary.weightHistory.length >= 2 && (
            <Card>
              <CardHeader title="Evolução de peso" description="Registrado nos últimos atendimentos" />
              <CardBody>
                <WeightSparkline data={summary.weightHistory} />
              </CardBody>
            </Card>
          )}

          <Card>
            <CardHeader
              title="Histórico do paciente"
              description="Consultas, vacinas, agendamentos e cobranças em ordem cronológica"
            />
            <CardBody>
              <PatientTimeline events={timeline} loading={loadingTimeline} />
            </CardBody>
          </Card>
        </div>
      </div>

      <PetForm open={modal === 'edit'} onClose={() => setModal('none')} pet={pet} />
      <MedicalRecordForm
        open={modal === 'record'}
        onClose={() => setModal('none')}
        defaultPetId={id}
      />
      <AppointmentForm
        open={modal === 'appointment'}
        onClose={() => setModal('none')}
        defaultPetId={id}
      />
    </div>
  );
}

function Row({
  icon,
  label,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-ink-300 mt-0.5">{icon}</span>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] uppercase tracking-widest text-ink-400">{label}</p>
        <p className="text-ink-600">{children}</p>
      </div>
    </div>
  );
}

function PetPhoto({ src, name }: { src: string | null; name: string }) {
  const [errored, setErrored] = useState(false);
  if (!src || errored) {
    return (
      <div className="absolute inset-0 flex items-center justify-center">
        <Avatar name={name} size="xl" className="!h-28 !w-28 !text-2xl" />
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={name}
      onError={() => setErrored(true)}
      className="absolute inset-0 h-full w-full object-cover"
    />
  );
}

function HeroStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[11px] uppercase tracking-widest text-ink-400">{label}</p>
      <p className="font-display text-2xl text-ink-700 leading-tight tabular-nums">{value}</p>
    </div>
  );
}

function WeightSparkline({ data }: { data: { date: string; weight: number }[] }) {
  const min = Math.min(...data.map((d) => d.weight));
  const max = Math.max(...data.map((d) => d.weight));
  const range = max - min || 1;
  const w = 100;
  const h = 32;
  const points = data
    .map((d, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = h - ((d.weight - min) / range) * h;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="flex items-center gap-4">
      <svg viewBox={`0 0 ${w} ${h}`} className="flex-1 h-12 overflow-visible">
        <polyline
          points={points}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-brand-700"
        />
        {data.map((d, i) => {
          const x = (i / (data.length - 1)) * w;
          const y = h - ((d.weight - min) / range) * h;
          return <circle key={i} cx={x} cy={y} r="1.5" fill="currentColor" className="text-brand-700" />;
        })}
      </svg>
      <div className="text-right text-xs">
        <p className="text-ink-400">Atual</p>
        <p className="font-display text-xl text-ink-700">{data[data.length - 1].weight} kg</p>
        <p className="text-ink-400">
          {data[0].weight === data[data.length - 1].weight
            ? 'estável'
            : data[data.length - 1].weight > data[0].weight
              ? `+${(data[data.length - 1].weight - data[0].weight).toFixed(1)} kg`
              : `${(data[data.length - 1].weight - data[0].weight).toFixed(1)} kg`}
        </p>
      </div>
    </div>
  );
}
