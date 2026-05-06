import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Stethoscope, Phone, ChevronRight } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import {
  APPOINTMENT_TYPE_LABEL,
  APPOINTMENT_TYPE_TONE,
  SPECIES_LABEL,
} from '@/lib/constants';
import { formatPhone } from '@/lib/utils';
import { MedicalRecordForm } from '@/features/medical-records/MedicalRecordForm';
import type { AppointmentFull } from '@/types';

interface Props {
  appointment: AppointmentFull;
}

export function HeroAppointmentCard({ appointment: a }: Props) {
  const [now, setNow] = useState(() => Date.now());
  const [attending, setAttending] = useState(false);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60_000);
    return () => clearInterval(id);
  }, []);

  const scheduled = new Date(a.scheduled_at).getTime();
  const diffMin = Math.round((scheduled - now) / 60_000);
  const isPast = diffMin < 0;
  const countdown = formatCountdown(diffMin);

  return (
    <>
      <div className="relative surface shadow-lift overflow-hidden">
        {/* Faixa lateral navy + textura sutil */}
        <div className="absolute left-0 top-0 bottom-0 w-2 bg-brand-600" aria-hidden />

        <div className="grid grid-cols-1 md:grid-cols-[auto_1fr_auto] items-center gap-5 p-5 sm:p-6 pl-7">
          <div className="flex items-center gap-4">
            <Avatar src={a.pet_photo_url} name={a.pet_name} size="xl" />
            <div className="min-w-0">
              <p className="text-[11px] uppercase tracking-widest text-ink-400 font-medium">
                {isPast ? 'Estava marcado' : 'Próximo na agenda'}
              </p>
              <h2 className="font-display text-3xl text-ink-700 truncate leading-none mt-1">
                {a.pet_name}
              </h2>
              <p className="text-sm text-ink-500 mt-1.5">
                {SPECIES_LABEL[a.pet_species]} • {a.tutor_name}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2 md:items-center md:text-center">
            <div>
              <p className="font-display text-4xl tabular-nums text-brand-600 leading-none">
                {countdown.value}
              </p>
              <p className="text-xs text-ink-400 mt-1 uppercase tracking-wider">
                {countdown.label}
              </p>
            </div>
            <div className="flex items-center gap-2 flex-wrap md:justify-center">
              <Badge tone={APPOINTMENT_TYPE_TONE[a.type]}>
                {APPOINTMENT_TYPE_LABEL[a.type]}
              </Badge>
              {a.tutor_phone && (
                <a
                  href={`tel:${a.tutor_phone}`}
                  className="inline-flex items-center gap-1 text-xs text-ink-500 hover:text-brand-700"
                >
                  <Phone size={12} />
                  {formatPhone(a.tutor_phone)}
                </a>
              )}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row md:flex-col gap-2 md:items-end">
            <button
              onClick={() => setAttending(true)}
              className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl bg-brand-600 text-white font-medium text-sm hover:bg-brand-700 hover:shadow-lift transition-all"
            >
              <Stethoscope size={16} />
              Atender agora
            </button>
            <Link
              to="/agendamentos"
              className="inline-flex items-center justify-center gap-1 text-xs text-ink-500 hover:text-brand-700"
            >
              ver agenda <ChevronRight size={12} />
            </Link>
          </div>
        </div>
      </div>

      <MedicalRecordForm
        open={attending}
        onClose={() => setAttending(false)}
        appointment={a}
      />
    </>
  );
}

function formatCountdown(diffMin: number): { value: string; label: string } {
  if (diffMin < 0) {
    const past = -diffMin;
    if (past < 60) return { value: `-${past}`, label: `min atrás` };
    return { value: `-${Math.round(past / 60)}h`, label: 'atrás' };
  }
  if (diffMin === 0) return { value: 'agora', label: 'chegando' };
  if (diffMin < 60) return { value: `${diffMin}`, label: 'minutos' };
  if (diffMin < 60 * 24) {
    const h = Math.floor(diffMin / 60);
    const m = diffMin % 60;
    return { value: m === 0 ? `${h}h` : `${h}h${m}`, label: 'até o atendimento' };
  }
  const d = Math.round(diffMin / (60 * 24));
  return { value: `${d}`, label: d === 1 ? 'dia' : 'dias' };
}
