import { supabase } from '@/lib/supabase';
import type { Tutor } from '@/types';
import type { Database } from '@/types/database';

type TutorInsert = Database['public']['Tables']['tutors']['Insert'];
type TutorUpdate = Database['public']['Tables']['tutors']['Update'];

export const tutorService = {
  async list(search?: string): Promise<Tutor[]> {
    let query = supabase.from('tutors').select('*').order('full_name');
    if (search?.trim()) {
      query = query.or(`full_name.ilike.%${search}%,phone.ilike.%${search}%,email.ilike.%${search}%`);
    }
    const { data, error } = await query;
    if (error) throw error;
    return data ?? [];
  },

  async get(id: string): Promise<Tutor | null> {
    const { data, error } = await supabase.from('tutors').select('*').eq('id', id).maybeSingle();
    if (error) throw error;
    return data;
  },

  async create(tutor: TutorInsert): Promise<Tutor> {
    const { data, error } = await supabase.from('tutors').insert(tutor).select().single();
    if (error) throw error;
    return data;
  },

  async update(id: string, tutor: TutorUpdate): Promise<Tutor> {
    const { data, error } = await supabase
      .from('tutors')
      .update(tutor)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('tutors').delete().eq('id', id);
    if (error) throw error;
  },

  async count(): Promise<number> {
    const { count, error } = await supabase
      .from('tutors')
      .select('*', { count: 'exact', head: true });
    if (error) throw error;
    return count ?? 0;
  },
};
