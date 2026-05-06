import { supabase } from '@/lib/supabase';
import type { Service } from '@/types';
import type { Database } from '@/types/database';

type Insert = Database['public']['Tables']['services']['Insert'];
type Update = Database['public']['Tables']['services']['Update'];

export const serviceCatalogService = {
  async list(): Promise<Service[]> {
    const { data, error } = await supabase
      .from('services')
      .select('*')
      .eq('active', true)
      .order('name');
    if (error) throw error;
    return data ?? [];
  },

  async create(s: Insert): Promise<Service> {
    const { data, error } = await supabase.from('services').insert(s).select().single();
    if (error) throw error;
    return data;
  },

  async update(id: string, s: Update): Promise<Service> {
    const { data, error } = await supabase
      .from('services')
      .update(s)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('services').update({ active: false }).eq('id', id);
    if (error) throw error;
  },
};
