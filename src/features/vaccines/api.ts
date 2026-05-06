import { supabase } from '@/lib/supabase';
import type { Vaccine } from '@/types';
import type { Database } from '@/types/database';

type Insert = Database['public']['Tables']['vaccines']['Insert'];

export const vaccineService = {
  async list(): Promise<(Vaccine & { pet?: { name: string; species: string } | null })[]> {
    const { data, error } = await supabase
      .from('vaccines')
      .select('*, pet:pets(name, species)')
      .order('applied_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as never;
  },

  async listByPet(petId: string): Promise<Vaccine[]> {
    const { data, error } = await supabase
      .from('vaccines')
      .select('*')
      .eq('pet_id', petId)
      .order('applied_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async upcoming(daysAhead = 30) {
    const today = new Date().toISOString().slice(0, 10);
    const limit = new Date(Date.now() + daysAhead * 86400000).toISOString().slice(0, 10);
    const { data, error } = await supabase
      .from('vaccines')
      .select('*, pet:pets(id, name, species, photo_url, tutor:tutors(full_name, phone))')
      .gte('next_dose_at', today)
      .lte('next_dose_at', limit)
      .order('next_dose_at');
    if (error) throw error;
    return data ?? [];
  },

  async create(v: Insert): Promise<Vaccine> {
    const { data, error } = await supabase.from('vaccines').insert(v).select().single();
    if (error) throw error;
    return data;
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('vaccines').delete().eq('id', id);
    if (error) throw error;
  },
};
