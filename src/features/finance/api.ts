import { supabase } from '@/lib/supabase';
import type { Invoice, InvoiceItem, InvoiceStatus, PaymentMethod } from '@/types';
import type { Database } from '@/types/database';

type InvoiceInsert = Database['public']['Tables']['invoices']['Insert'];
type InvoiceItemInsert = Database['public']['Tables']['invoice_items']['Insert'];

export interface InvoiceWithItems extends Invoice {
  items: InvoiceItem[];
  tutor?: { id: string; full_name: string; phone: string } | null;
}

export const financeService = {
  async list(status?: InvoiceStatus): Promise<InvoiceWithItems[]> {
    let q = supabase
      .from('invoices')
      .select('*, items:invoice_items(*), tutor:tutors(id, full_name, phone)')
      .order('issued_at', { ascending: false });
    if (status) q = q.eq('status', status);
    const { data, error } = await q;
    if (error) throw error;
    return (data ?? []) as unknown as InvoiceWithItems[];
  },

  async get(id: string): Promise<InvoiceWithItems | null> {
    const { data, error } = await supabase
      .from('invoices')
      .select('*, items:invoice_items(*), tutor:tutors(id, full_name, phone)')
      .eq('id', id)
      .maybeSingle();
    if (error) throw error;
    return (data ?? null) as unknown as InvoiceWithItems | null;
  },

  async createWithItems(args: {
    invoice: InvoiceInsert;
    items: Omit<InvoiceItemInsert, 'invoice_id'>[];
  }): Promise<Invoice> {
    const total = args.items.reduce((sum, it) => sum + it.quantity * it.unit_price, 0) -
      (args.invoice.discount ?? 0);

    const { data: invoice, error: invErr } = await supabase
      .from('invoices')
      .insert({ ...args.invoice, total })
      .select()
      .single();
    if (invErr) throw invErr;

    if (args.items.length > 0) {
      const { error: itemsErr } = await supabase
        .from('invoice_items')
        .insert(args.items.map((it) => ({ ...it, invoice_id: invoice.id })));
      if (itemsErr) throw itemsErr;
    }

    // Para itens com product_id, baixar do estoque
    for (const it of args.items) {
      if (it.product_id) {
        await supabase.from('stock_movements').insert({
          product_id: it.product_id,
          movement_type: 'saida',
          quantity: it.quantity,
          reason: `Venda fatura ${invoice.id.slice(0, 8)}`,
          unit_cost: null,
          created_by: null,
        });
      }
    }

    return invoice;
  },

  async settle(id: string, method: PaymentMethod): Promise<Invoice> {
    const { data, error } = await supabase
      .from('invoices')
      .update({ status: 'paga', paid_at: new Date().toISOString(), payment_method: method })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async cancel(id: string): Promise<void> {
    const { error } = await supabase.from('invoices').update({ status: 'cancelada' }).eq('id', id);
    if (error) throw error;
  },

  async revenueThisMonth(): Promise<number> {
    const start = new Date();
    start.setDate(1);
    start.setHours(0, 0, 0, 0);
    const { data, error } = await supabase
      .from('invoices')
      .select('total')
      .eq('status', 'paga')
      .gte('paid_at', start.toISOString());
    if (error) throw error;
    return (data ?? []).reduce((sum, i) => sum + Number(i.total ?? 0), 0);
  },
};
