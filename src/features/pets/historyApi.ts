import { supabase } from '@/lib/supabase';
import type {
  Application,
  AppointmentFull,
  Invoice,
  MedicalRecord,
  Prescription,
  PrescriptionItem,
  Vaccine,
} from '@/types';
import { APPLICATION_TYPE_LABEL } from '@/lib/constants';

export type TimelineEventType =
  | 'medical_record'
  | 'appointment'
  | 'vaccine'
  | 'application'
  | 'prescription'
  | 'invoice';

export interface TimelineEvent {
  id: string;
  type: TimelineEventType;
  occurred_at: string;
  title: string;
  subtitle?: string;
  ref:
    | MedicalRecord
    | AppointmentFull
    | Vaccine
    | Application
    | (Prescription & { items: PrescriptionItem[] })
    | Invoice;
}

export interface PatientSummary {
  totalVisits: number;
  lastVisitAt: string | null;
  totalSpent: number;
  openInvoicesTotal: number;
  vaccinesCount: number;
  upcomingDoses: number;
  upcomingAppointment: AppointmentFull | null;
  weightHistory: { date: string; weight: number }[];
}

export const patientHistoryService = {
  async timeline(petId: string): Promise<TimelineEvent[]> {
    const [recordsRes, apptsRes, vacsRes, appsRes, prescRes, invsRes] = await Promise.all([
      supabase
        .from('medical_records')
        .select('*')
        .eq('pet_id', petId)
        .order('occurred_at', { ascending: false }),
      supabase
        .from('v_appointments_full')
        .select('*')
        .eq('pet_id', petId)
        .order('scheduled_at', { ascending: false }),
      supabase
        .from('vaccines')
        .select('*')
        .eq('pet_id', petId)
        .order('applied_at', { ascending: false }),
      supabase
        .from('applications')
        .select('*')
        .eq('pet_id', petId)
        .order('applied_at', { ascending: false }),
      supabase
        .from('prescriptions')
        .select('*, items:prescription_items(*)')
        .eq('pet_id', petId)
        .order('issued_at', { ascending: false }),
      supabase
        .from('invoices')
        .select('*')
        .eq('pet_id', petId)
        .order('issued_at', { ascending: false }),
    ]);

    const events: TimelineEvent[] = [];
    // Agendamentos que já têm prontuário vinculado: ocultados (o prontuário é o registro definitivo)
    const consumedAppointmentIds = new Set(
      (recordsRes.data ?? [])
        .map((r) => r.appointment_id)
        .filter((x): x is string => !!x),
    );

    (recordsRes.data ?? []).forEach((r) => {
      events.push({
        id: `mr-${r.id}`,
        type: 'medical_record',
        occurred_at: r.occurred_at,
        title: r.diagnosis ?? 'Consulta',
        subtitle: r.symptoms ?? r.anamnesis ?? undefined,
        ref: r as MedicalRecord,
      });
    });

    (apptsRes.data ?? [])
      .filter((a) => !consumedAppointmentIds.has(a.id))
      .forEach((a) => {
        events.push({
          id: `ap-${a.id}`,
          type: 'appointment',
          occurred_at: a.scheduled_at,
          title: `Agendamento — ${a.type}`,
          subtitle: a.reason ?? undefined,
          ref: a as AppointmentFull,
        });
      });

    (vacsRes.data ?? []).forEach((v) => {
      events.push({
        id: `vc-${v.id}`,
        type: 'vaccine',
        occurred_at: v.applied_at,
        title: `Vacina aplicada — ${v.name}`,
        subtitle: v.manufacturer
          ? `${v.manufacturer}${v.batch ? ` • lote ${v.batch}` : ''}`
          : undefined,
        ref: v as Vaccine,
      });
    });

    (appsRes.data ?? []).forEach((a) => {
      events.push({
        id: `app-${a.id}`,
        type: 'application',
        occurred_at: a.applied_at,
        title: `${APPLICATION_TYPE_LABEL[a.type as keyof typeof APPLICATION_TYPE_LABEL] ?? 'Aplicação'} — ${a.name}`,
        subtitle: a.dose
          ? `Dose: ${a.dose}${a.batch ? ` • lote ${a.batch}` : ''}`
          : a.batch ? `Lote ${a.batch}` : undefined,
        ref: a as Application,
      });
    });

    (prescRes.data ?? []).forEach((p) => {
      const items = (p.items ?? []) as PrescriptionItem[];
      events.push({
        id: `pr-${p.id}`,
        type: 'prescription',
        occurred_at: p.issued_at,
        title: `Receituário — ${items.length} item${items.length === 1 ? '' : 's'}`,
        subtitle: items.slice(0, 2).map((it) => it.description).join(' · ') || undefined,
        ref: { ...p, items } as Prescription & { items: PrescriptionItem[] },
      });
    });

    (invsRes.data ?? []).forEach((i) => {
      events.push({
        id: `in-${i.id}`,
        type: 'invoice',
        occurred_at: i.issued_at,
        title: `Fatura ${i.status}`,
        subtitle: `Total ${Number(i.total).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`,
        ref: i as Invoice,
      });
    });

    return events.sort(
      (a, b) => new Date(b.occurred_at).getTime() - new Date(a.occurred_at).getTime(),
    );
  },

  async summary(petId: string): Promise<PatientSummary> {
    const [recordsRes, apptsRes, vacsRes, invsRes] = await Promise.all([
      supabase
        .from('medical_records')
        .select('occurred_at, weight_kg')
        .eq('pet_id', petId)
        .order('occurred_at', { ascending: false }),
      supabase
        .from('v_appointments_full')
        .select('*')
        .eq('pet_id', petId)
        .gte('scheduled_at', new Date().toISOString())
        .in('status', ['agendado', 'confirmado'])
        .order('scheduled_at')
        .limit(1),
      supabase
        .from('vaccines')
        .select('next_dose_at')
        .eq('pet_id', petId),
      supabase
        .from('invoices')
        .select('total, status')
        .eq('pet_id', petId),
    ]);

    const records = recordsRes.data ?? [];
    const vacs = vacsRes.data ?? [];
    const invs = invsRes.data ?? [];
    const today = new Date();
    const in30 = new Date(Date.now() + 30 * 86400000);

    const weightHistory = records
      .filter((r) => r.weight_kg != null)
      .map((r) => ({ date: r.occurred_at, weight: Number(r.weight_kg) }))
      .reverse();

    return {
      totalVisits: records.length,
      lastVisitAt: records[0]?.occurred_at ?? null,
      totalSpent: invs
        .filter((i) => i.status === 'paga')
        .reduce((s, i) => s + Number(i.total ?? 0), 0),
      openInvoicesTotal: invs
        .filter((i) => i.status === 'aberta' || i.status === 'vencida')
        .reduce((s, i) => s + Number(i.total ?? 0), 0),
      vaccinesCount: vacs.length,
      upcomingDoses: vacs.filter(
        (v) =>
          v.next_dose_at &&
          new Date(v.next_dose_at) >= today &&
          new Date(v.next_dose_at) <= in30,
      ).length,
      upcomingAppointment: (apptsRes.data?.[0] as AppointmentFull) ?? null,
      weightHistory,
    };
  },
};
