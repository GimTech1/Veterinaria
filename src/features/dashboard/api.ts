import { supabase } from '@/lib/supabase';
import type { AppointmentFull, PetSpecies } from '@/types';

export interface BirthdayPet {
  id: string;
  name: string;
  species: PetSpecies;
  photo_url: string | null;
  tutor_name: string | null;
  birth_date: string;
  daysUntil: number;
  ageTurning: number;
}

export interface AttentionItem {
  pet: {
    id: string;
    name: string;
    species: PetSpecies;
    photo_url: string | null;
    tutor_name: string | null;
  };
  reason: 'vacina_vencida' | 'sem_retorno';
  detail: string;
  daysOverdue?: number;
}

function daysUntilNextOccurrence(birthDate: string): { days: number; ageTurning: number } {
  const now = new Date();
  const birth = new Date(birthDate);
  const thisYear = new Date(now.getFullYear(), birth.getMonth(), birth.getDate());
  const target = thisYear < now
    ? new Date(now.getFullYear() + 1, birth.getMonth(), birth.getDate())
    : thisYear;
  const diffMs = target.getTime() - now.setHours(0, 0, 0, 0);
  const days = Math.round(diffMs / 86400000);
  const ageTurning = target.getFullYear() - birth.getFullYear();
  return { days, ageTurning };
}

export const dashboardService = {
  /** Próximo atendimento (depois de agora), status agendado ou confirmado. */
  async heroAppointment(): Promise<AppointmentFull | null> {
    const { data } = await supabase
      .from('v_appointments_full')
      .select('*')
      .gte('scheduled_at', new Date().toISOString())
      .in('status', ['agendado', 'confirmado', 'em_atendimento'])
      .order('scheduled_at')
      .limit(1)
      .maybeSingle();
    return (data as AppointmentFull | null) ?? null;
  },

  /** Pets que fazem aniversário nos próximos `daysAhead` dias. */
  async birthdays(daysAhead = 14): Promise<BirthdayPet[]> {
    const { data, error } = await supabase
      .from('pets')
      .select('id, name, species, photo_url, birth_date, tutor:tutors(full_name)')
      .eq('active', true)
      .not('birth_date', 'is', null);
    if (error) throw error;

    const list: BirthdayPet[] = [];
    for (const p of data ?? []) {
      if (!p.birth_date) continue;
      const { days, ageTurning } = daysUntilNextOccurrence(p.birth_date);
      if (days <= daysAhead) {
        list.push({
          id: p.id,
          name: p.name,
          species: p.species as PetSpecies,
          photo_url: p.photo_url,
          tutor_name: (p.tutor as unknown as { full_name?: string } | null)?.full_name ?? null,
          birth_date: p.birth_date,
          daysUntil: days,
          ageTurning,
        });
      }
    }
    return list.sort((a, b) => a.daysUntil - b.daysUntil);
  },

  /** Pets que precisam de atenção: vacina vencida ou sem retorno em 6+ meses. */
  async needsAttention(monthsLapsed = 6): Promise<AttentionItem[]> {
    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);
    const lapsedDate = new Date(today);
    lapsedDate.setMonth(lapsedDate.getMonth() - monthsLapsed);

    const [vacRes, petsRes, recordsRes] = await Promise.all([
      supabase
        .from('vaccines')
        .select('id, next_dose_at, pet:pets(id, name, species, photo_url, active, tutor:tutors(full_name))')
        .lt('next_dose_at', todayStr),
      supabase
        .from('pets')
        .select('id, name, species, photo_url, tutor:tutors(full_name)')
        .eq('active', true),
      supabase
        .from('medical_records')
        .select('pet_id, occurred_at')
        .order('occurred_at', { ascending: false }),
    ]);

    const items: AttentionItem[] = [];
    const seen = new Set<string>();

    // vacinas vencidas — agrupar por pet (1 alerta por pet)
    for (const v of vacRes.data ?? []) {
      const pet = v.pet as unknown as {
        id: string;
        name: string;
        species: PetSpecies;
        photo_url: string | null;
        active: boolean;
        tutor: { full_name: string } | null;
      } | null;
      if (!pet?.active || seen.has(pet.id)) continue;
      seen.add(pet.id);
      const overdue = Math.max(
        0,
        Math.round((today.getTime() - new Date(v.next_dose_at!).getTime()) / 86400000),
      );
      items.push({
        pet: {
          id: pet.id,
          name: pet.name,
          species: pet.species,
          photo_url: pet.photo_url,
          tutor_name: pet.tutor?.full_name ?? null,
        },
        reason: 'vacina_vencida',
        detail: overdue === 0 ? 'Reforço hoje' : `Reforço atrasado há ${overdue} dia${overdue > 1 ? 's' : ''}`,
        daysOverdue: overdue,
      });
    }

    // último prontuário por pet
    const lastRecordByPet = new Map<string, string>();
    for (const r of recordsRes.data ?? []) {
      if (!lastRecordByPet.has(r.pet_id)) lastRecordByPet.set(r.pet_id, r.occurred_at);
    }

    // pets sem visita em 6+ meses (que tiveram pelo menos 1 visita)
    for (const p of petsRes.data ?? []) {
      if (seen.has(p.id)) continue;
      const last = lastRecordByPet.get(p.id);
      if (!last) continue;
      if (new Date(last) >= lapsedDate) continue;
      seen.add(p.id);
      const daysSince = Math.round((today.getTime() - new Date(last).getTime()) / 86400000);
      const tutor = p.tutor as unknown as { full_name?: string } | null;
      items.push({
        pet: {
          id: p.id,
          name: p.name,
          species: p.species as PetSpecies,
          photo_url: p.photo_url,
          tutor_name: tutor?.full_name ?? null,
        },
        reason: 'sem_retorno',
        detail: `Sem retorno há ${Math.round(daysSince / 30)} meses`,
      });
    }

    return items.slice(0, 8);
  },
};
