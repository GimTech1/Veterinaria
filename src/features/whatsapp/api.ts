/**
 * WhatsApp service — stub.
 *
 * O envio real precisa ser feito server-side (Edge Function no Supabase ou
 * backend próprio) por dois motivos:
 *   1. CORS — Z-API e Evolution não aceitam request direto do navegador.
 *   2. Segurança — o token não pode ficar exposto no front.
 *
 * Fluxo recomendado:
 *   1. Frontend chama edge function: `POST /functions/v1/send-whatsapp`
 *   2. Edge function lê `clinic_settings.whatsapp_*` no banco
 *   3. Edge function faz a request pro provedor (Z-API ou Evolution)
 *   4. Edge function retorna sucesso/erro pro front
 *
 * Edge function de exemplo (Supabase Functions, Deno):
 * ```ts
 * import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
 * Deno.serve(async (req) => {
 *   const { phone, message } = await req.json();
 *   const supabase = createClient(
 *     Deno.env.get('SUPABASE_URL')!,
 *     Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
 *   );
 *   const { data: cfg } = await supabase
 *     .from('clinic_settings')
 *     .select('whatsapp_provider, whatsapp_endpoint, whatsapp_token')
 *     .eq('id', 1).single();
 *   if (cfg?.whatsapp_provider === 'zapi') {
 *     await fetch(cfg.whatsapp_endpoint!, {
 *       method: 'POST',
 *       headers: { 'Content-Type': 'application/json', 'Client-Token': cfg.whatsapp_token! },
 *       body: JSON.stringify({ phone, message }),
 *     });
 *   } else if (cfg?.whatsapp_provider === 'evolution') {
 *     await fetch(cfg.whatsapp_endpoint!, {
 *       method: 'POST',
 *       headers: { 'Content-Type': 'application/json', apikey: cfg.whatsapp_token! },
 *       body: JSON.stringify({ number: phone, text: message }),
 *     });
 *   }
 *   return new Response('ok');
 * });
 * ```
 *
 * Templates sugeridos (gerados pelo cron job):
 *   - Lembrete vacina: "Oi {tutor}! O reforço da {vacina} do {pet} é {data}.
 *     Quer agendar? — {clinica}"
 *   - Aniversário: "🎉 Hoje o {pet} faz {idade} anos! Felicidades aí —
 *     equipe {clinica}"
 *   - Confirmação atendimento: "Confirma o atendimento do {pet} amanhã às
 *     {hora}? Responda SIM ou NÃO. — {clinica}"
 */

import { supabase } from '@/lib/supabase';

export interface SendArgs {
  phone: string;
  message: string;
}

export const whatsappService = {
  /**
   * Chama a edge function configurada. Não funciona até a Function ser
   * deployada no Supabase com nome `send-whatsapp`.
   */
  async send({ phone, message }: SendArgs): Promise<{ ok: boolean; error?: string }> {
    try {
      const { data, error } = await supabase.functions.invoke('send-whatsapp', {
        body: { phone, message },
      });
      if (error) return { ok: false, error: error.message };
      return { ok: true, ...data };
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Erro desconhecido' };
    }
  },

  /** Helpers de templates — geram mensagens consistentes. */
  templates: {
    vaccineReminder: (args: {
      tutor: string;
      pet: string;
      vaccine: string;
      date: string;
      clinic: string;
    }) =>
      `Oi ${args.tutor}! O reforço da vacina ${args.vaccine} do ${args.pet} está marcado pra ${args.date}. Confirma a agenda com a gente? — ${args.clinic}`,

    birthday: (args: { pet: string; age: number; clinic: string }) =>
      `🎂 Hoje o ${args.pet} faz ${args.age} ano${args.age > 1 ? 's' : ''}! Parabéns ao aniversariante — equipe ${args.clinic}`,

    appointmentConfirm: (args: {
      tutor: string;
      pet: string;
      time: string;
      clinic: string;
    }) =>
      `Olá ${args.tutor}! Confirma o atendimento do ${args.pet} amanhã às ${args.time}? Responda SIM ou NÃO. — ${args.clinic}`,

    overdueReturn: (args: { tutor: string; pet: string; months: number; clinic: string }) =>
      `Oi ${args.tutor}, faz ${args.months} meses que o ${args.pet} não passa pra um check-up. Quer agendar? — ${args.clinic}`,
  },
};
