import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !key) {
  // eslint-disable-next-line no-console
  console.warn(
    '[PetLuxe] VITE_SUPABASE_URL ou VITE_SUPABASE_ANON_KEY ausentes. ' +
      'Crie um .env baseado em .env.example.',
  );
}

/**
 * Cliente Supabase. O tipo é deliberadamente "any" — segurança de tipo é
 * garantida nas camadas de service via @/types (Tutor, Pet, etc.) ao invés
 * de gerar tipos do schema do banco. Trade-off consciente para evitar
 * arrastar a complexidade do `supabase gen types` enquanto o schema muda.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const supabase: SupabaseClient<any, 'public', any> = createClient(url ?? '', key ?? '', {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
