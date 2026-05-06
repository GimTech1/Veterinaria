import { supabase } from '@/lib/supabase';
import type {
  Application,
  ApplicationType,
  MedicalRecord,
  Prescription,
  PrescriptionItem,
} from '@/types';

export interface ApplicationInput {
  type: ApplicationType;
  name: string;
  product_id?: string | null;
  dose?: string | null;
  batch?: string | null;
  next_application_at?: string | null;
  notes?: string | null;
}

export interface PrescriptionItemInput {
  product_id?: string | null;
  description: string;
  dosage?: string | null;
  frequency?: string | null;
  duration?: string | null;
  quantity?: number | null;
  instructions?: string | null;
}

export const medicalRecordService = {
  async lastForPet(petId: string): Promise<MedicalRecord | null> {
    const { data, error } = await supabase
      .from('medical_records')
      .select('*')
      .eq('pet_id', petId)
      .order('occurred_at', { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error) throw error;
    return data;
  },

  async listByPet(petId: string): Promise<MedicalRecord[]> {
    const { data, error } = await supabase
      .from('medical_records')
      .select('*')
      .eq('pet_id', petId)
      .order('occurred_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async create(record: Partial<MedicalRecord>): Promise<MedicalRecord> {
    const { data, error } = await supabase.from('medical_records').insert(record).select().single();
    if (error) throw error;
    return data;
  },

  async update(id: string, record: Partial<MedicalRecord>): Promise<MedicalRecord> {
    const { data, error } = await supabase
      .from('medical_records')
      .update(record)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('medical_records').delete().eq('id', id);
    if (error) throw error;
  },
};

export const applicationService = {
  async listByPet(petId: string): Promise<Application[]> {
    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .eq('pet_id', petId)
      .order('applied_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  },

  async listByRecord(recordId: string): Promise<Application[]> {
    const { data, error } = await supabase
      .from('applications')
      .select('*')
      .eq('medical_record_id', recordId)
      .order('applied_at');
    if (error) throw error;
    return data ?? [];
  },

  async createBulk(args: {
    pet_id: string;
    medical_record_id: string | null;
    vet_id: string | null;
    items: ApplicationInput[];
  }): Promise<void> {
    if (args.items.length === 0) return;
    const rows = args.items.map((it) => ({
      pet_id: args.pet_id,
      medical_record_id: args.medical_record_id,
      vet_id: args.vet_id,
      product_id: it.product_id ?? null,
      type: it.type,
      name: it.name,
      dose: it.dose ?? null,
      batch: it.batch ?? null,
      next_application_at: it.next_application_at ?? null,
      notes: it.notes ?? null,
    }));
    const { error } = await supabase.from('applications').insert(rows);
    if (error) throw error;
  },
};

export interface PrescriptionWithItems extends Prescription {
  items: PrescriptionItem[];
}

export const prescriptionService = {
  async listByPet(petId: string): Promise<PrescriptionWithItems[]> {
    const { data, error } = await supabase
      .from('prescriptions')
      .select('*, items:prescription_items(*)')
      .eq('pet_id', petId)
      .order('issued_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as unknown as PrescriptionWithItems[];
  },

  async createWithItems(args: {
    pet_id: string;
    medical_record_id: string | null;
    vet_id: string | null;
    notes?: string | null;
    items: PrescriptionItemInput[];
  }): Promise<Prescription | null> {
    if (args.items.length === 0) return null;
    const { data: prescription, error } = await supabase
      .from('prescriptions')
      .insert({
        pet_id: args.pet_id,
        medical_record_id: args.medical_record_id,
        vet_id: args.vet_id,
        notes: args.notes ?? null,
      })
      .select()
      .single();
    if (error) throw error;

    const itemsRows = args.items.map((it) => ({
      prescription_id: prescription.id,
      product_id: it.product_id ?? null,
      description: it.description,
      dosage: it.dosage ?? null,
      frequency: it.frequency ?? null,
      duration: it.duration ?? null,
      quantity: it.quantity ?? null,
      instructions: it.instructions ?? null,
    }));
    const { error: itemsErr } = await supabase.from('prescription_items').insert(itemsRows);
    if (itemsErr) throw itemsErr;

    return prescription;
  },
};
