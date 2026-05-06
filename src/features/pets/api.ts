import { supabase } from '@/lib/supabase';
import type { Pet, PetWithTutor } from '@/types';
import type { Database } from '@/types/database';

type PetInsert = Database['public']['Tables']['pets']['Insert'];
type PetUpdate = Database['public']['Tables']['pets']['Update'];

export const petService = {
  async list(search?: string): Promise<PetWithTutor[]> {
    let query = supabase
      .from('pets')
      .select('*, tutor:tutors(id, full_name, phone)')
      .eq('active', true)
      .order('name');
    if (search?.trim()) {
      query = query.ilike('name', `%${search}%`);
    }
    const { data, error } = await query;
    if (error) throw error;
    return (data ?? []) as unknown as PetWithTutor[];
  },

  async listByTutor(tutorId: string): Promise<Pet[]> {
    const { data, error } = await supabase
      .from('pets')
      .select('*')
      .eq('tutor_id', tutorId)
      .order('name');
    if (error) throw error;
    return data ?? [];
  },

  async get(id: string): Promise<PetWithTutor | null> {
    const { data, error } = await supabase
      .from('pets')
      .select('*, tutor:tutors(id, full_name, phone)')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return data as unknown as PetWithTutor | null;
  },

  async create(pet: PetInsert): Promise<Pet> {
    const { data, error } = await supabase.from('pets').insert(pet).select().single();
    if (error) throw error;
    return data;
  },

  async update(id: string, pet: PetUpdate): Promise<Pet> {
    const { data, error } = await supabase
      .from('pets')
      .update(pet)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async remove(id: string): Promise<void> {
    // soft delete preferível
    const { error } = await supabase.from('pets').update({ active: false }).eq('id', id);
    if (error) throw error;
  },

  async count(): Promise<number> {
    const { count, error } = await supabase
      .from('pets')
      .select('*', { count: 'exact', head: true })
      .eq('active', true);
    if (error) throw error;
    return count ?? 0;
  },

  /**
   * Faz upload da foto pro bucket `pet-photos` e retorna a URL pública.
   * Bucket precisa existir e estar marcado como público no Supabase.
   */
  async uploadPhoto(file: File): Promise<string> {
    const ext = file.name.split('.').pop()?.toLowerCase() ?? 'jpg';
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from('pet-photos').upload(path, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || `image/${ext}`,
    });
    if (error) throw error;
    const { data } = supabase.storage.from('pet-photos').getPublicUrl(path);
    return data.publicUrl;
  },
};
