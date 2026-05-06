import { useState } from 'react';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Stethoscope,
  Syringe,
  Receipt,
  Pill as PillIcon,
  FileText,
  Printer,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { cn, formatCurrency } from '@/lib/utils';
import {
  APPLICATION_TYPE_LABEL,
  APPOINTMENT_STATUS_LABEL,
  APPOINTMENT_STATUS_TONE,
  APPOINTMENT_TYPE_LABEL,
  INVOICE_STATUS_LABEL,
  INVOICE_STATUS_TONE,
} from '@/lib/constants';
import type {
  Application,
  AppointmentFull,
  Invoice,
  MedicalRecord,
  Prescription,
  PrescriptionItem,
  Vaccine,
} from '@/types';
import type { TimelineEvent, TimelineEventType } from '@/features/pets/historyApi';

const ICONS: Record<TimelineEventType, typeof CalendarDays> = {
  appointment:    CalendarDays,
  medical_record: Stethoscope,
  vaccine:        Syringe,
  application:    PillIcon,
  prescription:   FileText,
  invoice:        Receipt,
};

const ICON_COLOR: Record<TimelineEventType, string> = {
  medical_record: 'text-brand-700 bg-brand-50',
  appointment:    'text-ink-600 bg-cream-200',
  vaccine:        'text-sky-700 bg-sky-50',
  application:    'text-brand-700 bg-brand-100',
  prescription:   'text-sun-700 bg-sun-100',
  invoice:        'text-ink-600 bg-cream-200',
};

interface Props {
  events: TimelineEvent[];
  loading?: boolean;
}

export function PatientTimeline({ events, loading }: Props) {
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="skeleton h-16 rounded-xl" />
        ))}
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <p className="text-sm text-ink-400 py-10 text-center">
        Sem registros no histórico ainda.
      </p>
    );
  }

  return (
    <ol className="relative space-y-1 pl-6 before:absolute before:left-[14px] before:top-2 before:bottom-2 before:w-px before:bg-ivory-300">
      {events.map((ev) => (
        <TimelineRow key={ev.id} event={ev} />
      ))}
    </ol>
  );
}

function TimelineRow({ event }: { event: TimelineEvent }) {
  const [expanded, setExpanded] = useState(false);
  const Icon = ICONS[event.type];

  return (
    <li className="relative">
      <div
        className={cn(
          'absolute -left-6 top-3 h-7 w-7 rounded-full flex items-center justify-center ring-4 ring-white',
          ICON_COLOR[event.type],
        )}
      >
        <Icon size={14} strokeWidth={2} />
      </div>
      <button
        onClick={() => setExpanded((v) => !v)}
        className="w-full text-left py-3 pl-3 pr-2 hover:bg-ivory-100/60 rounded-xl transition-colors"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <p className="text-sm font-medium text-ink-700">{event.title}</p>
              <TopBadge event={event} />
            </div>
            {event.subtitle && (
              <p className="text-xs text-ink-400 mt-0.5 line-clamp-1">{event.subtitle}</p>
            )}
          </div>
          <div className="flex items-center gap-1 text-xs text-ink-400 flex-shrink-0">
            <time>{format(new Date(event.occurred_at), "dd MMM yyyy", { locale: ptBR })}</time>
            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          </div>
        </div>
        {expanded && <Details event={event} />}
      </button>
    </li>
  );
}

function TopBadge({ event }: { event: TimelineEvent }) {
  switch (event.type) {
    case 'medical_record':
      return <Badge tone="info">Prontuário</Badge>;
    case 'appointment': {
      const a = event.ref as AppointmentFull;
      return (
        <Badge tone={APPOINTMENT_STATUS_TONE[a.status]}>
          {APPOINTMENT_STATUS_LABEL[a.status]}
        </Badge>
      );
    }
    case 'vaccine':
      return <Badge tone="success">Vacina</Badge>;
    case 'application':
      return <Badge tone="brand">Aplicação</Badge>;
    case 'prescription':
      return <Badge tone="sun">Receituário</Badge>;
    case 'invoice': {
      const i = event.ref as Invoice;
      return <Badge tone={INVOICE_STATUS_TONE[i.status]}>{INVOICE_STATUS_LABEL[i.status]}</Badge>;
    }
  }
}

function Details({ event }: { event: TimelineEvent }) {
  switch (event.type) {
    case 'medical_record': {
      const r = event.ref as MedicalRecord;
      return (
        <div className="mt-3 space-y-2 text-xs text-ink-500 border-t border-cream-200 pt-3">
          {(r.weight_kg || r.temperature || r.heart_rate || r.respiratory_rate) && (
            <div className="flex flex-wrap gap-3">
              {r.weight_kg && <Pill label="Peso" value={`${r.weight_kg} kg`} />}
              {r.temperature && <Pill label="Temp." value={`${r.temperature}°C`} />}
              {r.heart_rate && <Pill label="FC" value={`${r.heart_rate} bpm`} />}
              {r.respiratory_rate && <Pill label="FR" value={`${r.respiratory_rate} rpm`} />}
            </div>
          )}
          <Block label="Anamnese" value={r.anamnesis} />
          <Block label="Sintomas" value={r.symptoms} />
          <Block label="Diagnóstico" value={r.diagnosis} />
          <Block label="Tratamento" value={r.treatment} />
          <Block label="Prescrição" value={r.prescription} />
          <Link
            to={`/imprimir/prontuario/${r.id}`}
            target="_blank"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1.5 mt-2 text-brand-700 hover:text-brand-800 font-medium"
          >
            <Printer size={12} /> Imprimir prontuário e receita
          </Link>
        </div>
      );
    }
    case 'appointment': {
      const a = event.ref as AppointmentFull;
      return (
        <div className="mt-3 text-xs text-ink-500 border-t border-ivory-200 pt-3 space-y-1">
          <p>
            <strong>Tipo:</strong> {APPOINTMENT_TYPE_LABEL[a.type]} • {a.duration_minutes} min
          </p>
          {a.vet_name && <p><strong>Veterinário:</strong> {a.vet_name}</p>}
          {a.reason && <p><strong>Motivo:</strong> {a.reason}</p>}
          {a.price != null && <p><strong>Valor:</strong> {formatCurrency(Number(a.price))}</p>}
        </div>
      );
    }
    case 'vaccine': {
      const v = event.ref as Vaccine;
      return (
        <div className="mt-3 text-xs text-ink-500 border-t border-ivory-200 pt-3 space-y-1">
          {v.manufacturer && <p><strong>Fabricante:</strong> {v.manufacturer}</p>}
          {v.batch && <p><strong>Lote:</strong> {v.batch}</p>}
          {v.next_dose_at && (
            <p>
              <strong>Próxima dose:</strong> {format(new Date(v.next_dose_at), 'dd/MM/yyyy')}
            </p>
          )}
          {v.notes && <p>{v.notes}</p>}
        </div>
      );
    }
    case 'application': {
      const a = event.ref as Application;
      return (
        <div className="mt-3 text-xs text-ink-500 border-t border-cream-200 pt-3 space-y-1">
          <p>
            <strong>Tipo:</strong> {APPLICATION_TYPE_LABEL[a.type]}
          </p>
          {a.dose && <p><strong>Dose:</strong> {a.dose}</p>}
          {a.batch && <p><strong>Lote:</strong> {a.batch}</p>}
          {a.next_application_at && (
            <p>
              <strong>Próxima aplicação:</strong>{' '}
              {format(new Date(a.next_application_at), 'dd/MM/yyyy')}
            </p>
          )}
          {a.notes && <p>{a.notes}</p>}
        </div>
      );
    }
    case 'prescription': {
      const p = event.ref as Prescription & { items: PrescriptionItem[] };
      return (
        <div className="mt-3 text-xs text-ink-500 border-t border-cream-200 pt-3 space-y-2">
          {p.items.map((it) => (
            <div key={it.id} className="rounded-lg bg-cream-50 border border-cream-200 px-3 py-2">
              <p className="font-medium text-ink-700">{it.description}</p>
              <p className="text-ink-500 mt-0.5">
                {[it.dosage, it.frequency, it.duration].filter(Boolean).join(' · ')}
                {it.quantity ? ` · qtd ${it.quantity}` : ''}
              </p>
              {it.instructions && <p className="text-ink-400 italic mt-0.5">{it.instructions}</p>}
            </div>
          ))}
          {p.notes && <p className="text-ink-400 italic">{p.notes}</p>}
        </div>
      );
    }
    case 'invoice': {
      const i = event.ref as Invoice;
      return (
        <div className="mt-3 text-xs text-ink-500 border-t border-cream-200 pt-3 space-y-1">
          <p>
            <strong>Total:</strong> {formatCurrency(Number(i.total))}
          </p>
          {i.payment_method && <p><strong>Pagamento:</strong> {i.payment_method}</p>}
          {i.paid_at && (
            <p>
              <strong>Pago em:</strong> {format(new Date(i.paid_at), 'dd/MM/yyyy')}
            </p>
          )}
          <Link
            to={`/imprimir/fatura/${i.id}`}
            target="_blank"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1.5 mt-2 text-brand-700 hover:text-brand-800 font-medium"
          >
            <Printer size={12} /> Imprimir {i.status === 'paga' ? 'recibo' : 'fatura'}
          </Link>
        </div>
      );
    }
  }
}

function Pill({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-ivory-100 text-ink-600">
      <span className="text-ink-400">{label}</span>
      <strong>{value}</strong>
    </span>
  );
}

function Block({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div>
      <p className="text-[11px] uppercase tracking-widest text-ink-400">{label}</p>
      <p className="text-ink-600 leading-relaxed whitespace-pre-line mt-0.5">{value}</p>
    </div>
  );
}
