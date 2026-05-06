import { supabase } from '@/lib/supabase';
import type { ClinicSettings } from '@/types';

export const clinicService = {
  async get(): Promise<ClinicSettings | null> {
    const { data, error } = await supabase
      .from('clinic_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async update(patch: Partial<ClinicSettings>): Promise<ClinicSettings> {
    const { data, error } = await supabase
      .from('clinic_settings')
      .upsert({ id: 1, ...patch })
      .select()
      .single();
    if (error) throw error;
    return data;
  },
};
