import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ArrowLeft, Printer } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { supabase } from '@/lib/supabase';
import { useClinic } from '@/features/settings/useClinic';
import { APPLICATION_TYPE_LABEL, SPECIES_LABEL } from '@/lib/constants';
import { calcAge, formatPhone } from '@/lib/utils';
import type {
  Application,
  MedicalRecord,
  Pet,
  PrescriptionItem,
  Profile,
  Tutor,
} from '@/types';

interface FullRecord extends MedicalRecord {
  pet: (Pet & { tutor: Tutor | null }) | null;
  vet: Profile | null;
  applications: Application[];
  prescriptions: { id: string; notes: string | null; items: PrescriptionItem[] }[];
}

export function PrintMedicalRecordPage() {
  const { id = '' } = useParams();
  const { data: clinic } = useClinic();

  const { data: record, isLoading } = useQuery({
    queryKey: ['medical-record', 'print', id],
    queryFn: async (): Promise<FullRecord | null> => {
      const { data: rec, error } = await supabase
        .from('medical_records')
        .select(
          '*, pet:pets(*, tutor:tutors(*)), vet:profiles(*), applications(*), prescriptions(*, items:prescription_items(*))',
        )
        .eq('id', id)
        .maybeSingle();
      if (error) throw error;
      return rec as unknown as FullRecord | null;
    },
  });

  // Auto print quando carregar (UX direto)
  useEffect(() => {
    if (record && clinic) {
      const t = setTimeout(() => window.print(), 350);
      return () => clearTimeout(t);
    }
  }, [record, clinic]);

  if (isLoading || !record) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  const pet = record.pet;
  const tutor = pet?.tutor;

  return (
    <div className="min-h-screen bg-cream-100 py-6 print:bg-white print:py-0">
      {/* Barra de ações — escondida na impressão */}
      <div className="max-w-3xl mx-auto px-4 mb-4 flex items-center justify-between print:hidden">
        <Link
          to={pet ? `/pets/${pet.id}` : '/prontuarios'}
          className="inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-700"
        >
          <ArrowLeft size={14} /> Voltar
        </Link>
        <Button leftIcon={<Printer size={16} />} onClick={() => window.print()}>
          Imprimir
        </Button>
      </div>

      {/* Folha A4 */}
      <article className="max-w-3xl mx-auto bg-white shadow-soft print:shadow-none p-8 sm:p-12 print:p-10">
        <PrintHeader clinic={clinic} title="Prontuário clínico" />

        <Section title="Paciente">
          <FieldGrid>
            <Field label="Pet" value={pet?.name ?? '—'} />
            <Field
              label="Espécie / Raça"
              value={`${pet ? SPECIES_LABEL[pet.species] : ''}${pet?.breed ? ` · ${pet.breed}` : ''}`}
            />
            <Field label="Idade" value={calcAge(pet?.birth_date)} />
            <Field
              label="Sexo"
              value={pet?.sex === 'male' ? 'Macho' : pet?.sex === 'female' ? 'Fêmea' : '—'}
            />
            <Field label="Microchip" value={pet?.microchip ?? '—'} />
            <Field label="Pelagem" value={pet?.color ?? '—'} />
          </FieldGrid>
          {pet?.allergies && (
            <p className="mt-3 text-sm">
              <strong>Alergias:</strong> {pet.allergies}
            </p>
          )}
        </Section>

        <Section title="Tutor">
          <FieldGrid>
            <Field label="Nome" value={tutor?.full_name ?? '—'} />
            <Field label="Telefone" value={tutor ? formatPhone(tutor.phone) : '—'} />
            <Field label="Documento" value={tutor?.document ?? '—'} />
            <Field
              label="Endereço"
              value={
                tutor?.address_street
                  ? `${tutor.address_street}, ${tutor.address_number ?? 's/n'} — ${tutor.address_city ?? ''}/${tutor.address_state ?? ''}`
                  : '—'
              }
            />
          </FieldGrid>
        </Section>

        <Section title="Atendimento">
          <FieldGrid>
            <Field
              label="Data"
              value={format(new Date(record.occurred_at), "dd 'de' MMMM 'de' yyyy 'às' HH:mm", {
                locale: ptBR,
              })}
            />
            <Field label="Veterinário(a)" value={record.vet?.full_name ?? '—'} />
          </FieldGrid>
        </Section>

        {(record.weight_kg || record.temperature || record.heart_rate || record.respiratory_rate) && (
          <Section title="Sinais vitais">
            <div className="grid grid-cols-4 gap-4 text-sm">
              {record.weight_kg && <Vital label="Peso" value={`${record.weight_kg} kg`} />}
              {record.temperature && <Vital label="Temp." value={`${record.temperature}°C`} />}
              {record.heart_rate && <Vital label="FC" value={`${record.heart_rate} bpm`} />}
              {record.respiratory_rate && <Vital label="FR" value={`${record.respiratory_rate} rpm`} />}
            </div>
          </Section>
        )}

        {record.anamnesis && <Block title="Anamnese" value={record.anamnesis} />}
        {record.symptoms && <Block title="Sintomas / Queixa" value={record.symptoms} />}
        {record.diagnosis && <Block title="Diagnóstico" value={record.diagnosis} />}
        {record.treatment && <Block title="Conduta / Tratamento" value={record.treatment} />}

        {record.applications && record.applications.length > 0 && (
          <Section title="Aplicações realizadas">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-ink-200">
                  <th className="text-left py-1.5 pr-3 font-medium text-ink-500">Tipo</th>
                  <th className="text-left py-1.5 pr-3 font-medium text-ink-500">Produto</th>
                  <th className="text-left py-1.5 pr-3 font-medium text-ink-500">Dose / Lote</th>
                  <th className="text-left py-1.5 font-medium text-ink-500">Próxima</th>
                </tr>
              </thead>
              <tbody>
                {record.applications.map((a) => (
                  <tr key={a.id} className="border-b border-ink-100">
                    <td className="py-1.5 pr-3">{APPLICATION_TYPE_LABEL[a.type]}</td>
                    <td className="py-1.5 pr-3">{a.name}</td>
                    <td className="py-1.5 pr-3">
                      {[a.dose, a.batch].filter(Boolean).join(' · ') || '—'}
                    </td>
                    <td className="py-1.5">
                      {a.next_application_at
                        ? format(new Date(a.next_application_at), 'dd/MM/yyyy')
                        : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Section>
        )}

        {record.prescriptions && record.prescriptions.some((p) => p.items.length > 0) && (
          <Section title="Receituário">
            {record.prescriptions.map((p) => (
              <div key={p.id} className="space-y-2 mb-4 last:mb-0">
                {p.items.map((it, idx) => (
                  <div key={it.id} className="text-sm">
                    <p>
                      <strong>{idx + 1}. {it.description}</strong>
                    </p>
                    <p className="text-ink-500 ml-4">
                      {[
                        it.dosage && `Posologia: ${it.dosage}`,
                        it.frequency && `Frequência: ${it.frequency}`,
                        it.duration && `Duração: ${it.duration}`,
                        it.quantity && `Qtd: ${it.quantity}`,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </p>
                    {it.instructions && (
                      <p className="text-ink-500 italic ml-4">{it.instructions}</p>
                    )}
                  </div>
                ))}
                {p.notes && <p className="text-sm text-ink-600 italic mt-2">{p.notes}</p>}
              </div>
            ))}
          </Section>
        )}

        {record.prescription && (
          <Block title="Observações da prescrição" value={record.prescription} />
        )}

        {/* Assinatura */}
        <div className="mt-12">
          <div className="border-t border-ink-700 pt-2 max-w-xs mx-auto text-center text-sm">
            {record.vet?.full_name ?? '_________________________'}
            <br />
            <span className="text-ink-500 text-xs">
              {clinic?.vet_council ?? 'Veterinário(a) responsável'}
            </span>
          </div>
        </div>

        <PrintFooter clinic={clinic} type="prescription" />
      </article>

      <PrintCSS />
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────
// Componentes auxiliares (compartilhados com PrintInvoice)
// ─────────────────────────────────────────────────────────────────────

export function PrintHeader({
  clinic,
  title,
}: {
  clinic: { name: string; cnpj: string | null; phone: string | null; email: string | null; address: string | null; city: string | null; state: string | null; logo_url: string | null } | null | undefined;
  title: string;
}) {
  return (
    <header className="flex items-start justify-between gap-6 pb-5 border-b border-ink-200 mb-6">
      <div className="flex items-start gap-3">
        {clinic?.logo_url && (
          <img src={clinic.logo_url} alt="Logo" className="h-14 w-14 object-contain" />
        )}
        <div>
          <h1 className="font-display text-2xl text-ink-700 leading-tight">{clinic?.name ?? 'Clínica'}</h1>
          <p className="text-xs text-ink-500 mt-1 leading-relaxed">
            {[
              clinic?.cnpj && `CNPJ ${clinic.cnpj}`,
              clinic?.phone,
              clinic?.email,
            ]
              .filter(Boolean)
              .join(' · ')}
            {clinic?.address && (
              <>
                <br />
                {clinic.address}
                {clinic.city && ` — ${clinic.city}`}
                {clinic.state && `/${clinic.state}`}
              </>
            )}
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-[10px] uppercase tracking-widest text-ink-400 font-medium">{title}</p>
        <p className="text-xs text-ink-500 mt-0.5">{format(new Date(), 'dd/MM/yyyy')}</p>
      </div>
    </header>
  );
}

export function PrintFooter({
  clinic,
  type,
}: {
  clinic: { receipt_footer: string | null; prescription_footer: string | null } | null | undefined;
  type: 'receipt' | 'prescription';
}) {
  const text = type === 'receipt' ? clinic?.receipt_footer : clinic?.prescription_footer;
  if (!text) return null;
  return (
    <footer className="mt-10 pt-4 border-t border-ink-100 text-xs text-ink-500 text-center leading-relaxed">
      {text}
    </footer>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mb-5">
      <h2 className="text-[11px] uppercase tracking-widest text-ink-500 font-semibold mb-2">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Block({ title, value }: { title: string; value: string }) {
  return (
    <Section title={title}>
      <p className="text-sm text-ink-700 leading-relaxed whitespace-pre-line">{value}</p>
    </Section>
  );
}

function FieldGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">{children}</div>;
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-ink-500 text-xs">{label}: </span>
      <span className="text-ink-700">{value}</span>
    </div>
  );
}

function Vital({ label, value }: { label: string; value: string }) {
  return (
    <div className="border border-ink-200 rounded-lg p-2 text-center">
      <p className="text-[10px] uppercase tracking-widest text-ink-500">{label}</p>
      <p className="font-semibold tabular-nums">{value}</p>
    </div>
  );
}

export function PrintCSS() {
  return (
    <style>{`
      @media print {
        @page { size: A4; margin: 12mm; }
        body { background: white !important; }
      }
    `}</style>
  );
}
