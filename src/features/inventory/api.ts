import { supabase } from '@/lib/supabase';
import type { Product, StockMovementType } from '@/types';
import type { Database } from '@/types/database';

type ProductInsert = Database['public']['Tables']['products']['Insert'];
type ProductUpdate = Database['public']['Tables']['products']['Update'];

export const productService = {
  async list(search?: string): Promise<Product[]> {
    let query = supabase.from('products').select('*').eq('active', true).order('name');
    if (search?.trim()) {
      query = query.or(`name.ilike.%${search}%,sku.ilike.%${search}%`);
    }
    const { data, error } = await query;
    if (error) throw error;
    return data ?? [];
  },

  async lowStock(): Promise<Product[]> {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('active', true)
      .order('stock_qty');
    if (error) throw error;
    return (data ?? []).filter((p) => p.stock_qty <= p.stock_min);
  },

  async create(product: ProductInsert): Promise<Product> {
    const { data, error } = await supabase.from('products').insert(product).select().single();
    if (error) throw error;
    return data;
  },

  async update(id: string, product: ProductUpdate): Promise<Product> {
    const { data, error } = await supabase
      .from('products')
      .update(product)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async remove(id: string): Promise<void> {
    const { error } = await supabase.from('products').update({ active: false }).eq('id', id);
    if (error) throw error;
  },

  async createMovement(args: {
    product_id: string;
    movement_type: StockMovementType;
    quantity: number;
    reason?: string;
    unit_cost?: number;
  }) {
    const { error } = await supabase.from('stock_movements').insert({
      product_id: args.product_id,
      movement_type: args.movement_type,
      quantity: args.quantity,
      reason: args.reason ?? null,
      unit_cost: args.unit_cost ?? null,
      created_by: null,
    });
    if (error) throw error;
  },
};
