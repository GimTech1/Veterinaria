import { supabase } from '@/lib/supabase';
import type { Appointment, AppointmentFull, AppointmentStatus } from '@/types';
import type { Database } from '@/types/database';

type AppointmentInsert = Database['public']['Tables']['appointments']['Insert'];
type AppointmentUpdate = Database['public']['Tables']['appointments']['Update'];

export const appointmentService = {
  async list(rangeStart?: string, rangeEnd?: string): Promise<AppointmentFull[]> {
    let q = supabase.from('v_appointments_full').select('*').order('scheduled_at');
    if (rangeStart) q = q.gte('scheduled_at', rangeStart);
    if (rangeEnd) q = q.lte('scheduled_at', rangeEnd);
    const { data, error } = await q;
    if (error) throw error;
    return data ?? [];
  },

  async upcoming(limit = 5): Promise<AppointmentFull[]> {
    const { data, error } = await supabase
      .from('v_appointments_full')
      .select('*')
      .gte('scheduled_at', new Date().toISOString())
      .in('status', ['agendado', 'confirmado'])
      .order('scheduled_at')
      .limit(limit);
    if (error) throw error;
    return data ?? [];
  },

  async get(id: string): Promise<Appointment | null> {
    const { data, error } = await supabase
      .from('appointments')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async create(appointment: AppointmentInsert): Promise<Appointment> {
    const { data, error } = await supabase
      .from('appointments')
      .insert(appointment)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async update(id: string, appointment: AppointmentUpdate): Promise<Appointment> {
    const { data, error } = await supabase
      .from('appointments')
      .update(appointment)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async setStatus(id: string, status: AppointmentStatus) {
    return this.update(id, { status });
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('appointments').delete().eq('id', id);
    if (error) throw error;
  },

  async todayCount(): Promise<number> {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    const { count, error } = await supabase
      .from('appointments')
      .select('*', { count: 'exact', head: true })
      .gte('scheduled_at', start.toISOString())
      .lte('scheduled_at', end.toISOString());
    if (error) throw error;
    return count ?? 0;
  },
};
