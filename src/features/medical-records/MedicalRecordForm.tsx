import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { AlertTriangle, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Dialog } from '@/components/ui/Dialog';
import { petService } from '@/features/pets/api';
import { appointmentService } from '@/features/appointments/api';
import {
  medicalRecordService,
  applicationService,
  prescriptionService,
  type ApplicationInput,
  type PrescriptionItemInput,
} from './api';
import { APPLICATION_TYPE_LABEL } from '@/lib/constants';
import type { ApplicationType, AppointmentFull } from '@/types';

interface Props {
  open: boolean;
  onClose: () => void;
  defaultPetId?: string;
  appointment?: AppointmentFull | null;
}

const empty = {
  pet_id: '',
  occurred_at: new Date().toISOString().slice(0, 16),
  anamnesis: '',
  symptoms: '',
  diagnosis: '',
  treatment: '',
  prescription_notes: '',
  weight_kg: '',
  temperature: '',
  heart_rate: '',
  respiratory_rate: '',
};

interface ApplicationRow extends ApplicationInput {
  key: string;
}
interface PrescriptionRow extends PrescriptionItemInput {
  key: string;
}

export function MedicalRecordForm({ open, onClose, defaultPetId, appointment }: Props) {
  const qc = useQueryClient();
  const [form, setForm] = useState(empty);
  const [applications, setApplications] = useState<ApplicationRow[]>([]);
  const [prescriptionItems, setPrescriptionItems] = useState<PrescriptionRow[]>([]);

  const { data: pets = [] } = useQuery({
    queryKey: ['pets', 'all'],
    queryFn: () => petService.list(),
    enabled: open,
  });

  const activePetId = appointment?.pet_id ?? defaultPetId ?? form.pet_id;

  const { data: petInfo } = useQuery({
    queryKey: ['pet', activePetId],
    queryFn: () => petService.get(activePetId),
    enabled: open && !!activePetId,
  });

  const { data: lastRecord } = useQuery({
    queryKey: ['medical-records', 'last', activePetId],
    queryFn: () => medicalRecordService.lastForPet(activePetId),
    enabled: open && !!activePetId,
  });

  useEffect(() => {
    if (!open) return;
    const baseDate = appointment?.scheduled_at ?? new Date().toISOString();
    setForm({
      ...empty,
      pet_id: appointment?.pet_id ?? defaultPetId ?? '',
      occurred_at: new Date(baseDate).toISOString().slice(0, 16),
      symptoms: appointment?.reason ?? '',
      weight_kg: lastRecord?.weight_kg ? String(lastRecord.weight_kg) : '',
      temperature: lastRecord?.temperature ? String(lastRecord.temperature) : '',
      heart_rate: lastRecord?.heart_rate ? String(lastRecord.heart_rate) : '',
      respiratory_rate: lastRecord?.respiratory_rate ? String(lastRecord.respiratory_rate) : '',
    });
    setApplications([]);
    setPrescriptionItems([]);
  }, [open, appointment?.id, defaultPetId, lastRecord?.id]);

  const saveMut = useMutation({
    mutationFn: async () => {
      const created = await medicalRecordService.create({
        pet_id: form.pet_id,
        vet_id: appointment?.vet_id ?? null,
        appointment_id: appointment?.id ?? null,
        occurred_at: new Date(form.occurred_at).toISOString(),
        anamnesis: form.anamnesis || null,
        symptoms: form.symptoms || null,
        diagnosis: form.diagnosis || null,
        treatment: form.treatment || null,
        prescription: form.prescription_notes || null,
        weight_kg: form.weight_kg ? Number(form.weight_kg) : null,
        temperature: form.temperature ? Number(form.temperature) : null,
        heart_rate: form.heart_rate ? Number(form.heart_rate) : null,
        respiratory_rate: form.respiratory_rate ? Number(form.respiratory_rate) : null,
      });

      if (form.weight_kg) {
        await petService.update(form.pet_id, { weight_kg: Number(form.weight_kg) });
      }

      if (applications.length > 0) {
        await applicationService.createBulk({
          pet_id: form.pet_id,
          medical_record_id: created.id,
          vet_id: appointment?.vet_id ?? null,
          items: applications,
        });
      }

      if (prescriptionItems.length > 0) {
        await prescriptionService.createWithItems({
          pet_id: form.pet_id,
          medical_record_id: created.id,
          vet_id: appointment?.vet_id ?? null,
          notes: form.prescription_notes || null,
          items: prescriptionItems,
        });
      }

      if (appointment) {
        await appointmentService.setStatus(appointment.id, 'concluido');
      }

      return created;
    },
    onSuccess: () => {
      const petName = appointment?.pet_name ?? petInfo?.name ?? 'Paciente';
      toast.success(
        appointment
          ? `Atendimento de ${petName} concluído.`
          : `Prontuário de ${petName} salvo.`,
      );
      qc.invalidateQueries({ queryKey: ['medical-records'] });
      qc.invalidateQueries({ queryKey: ['appointments'] });
      qc.invalidateQueries({ queryKey: ['pets'] });
      qc.invalidateQueries({ queryKey: ['patient-history'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      onClose();
    },
    onError: () => toast.error('Erro ao salvar.'),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.pet_id) return toast.error('Selecione o pet.');
    saveMut.mutate();
  };

  const allergies = petInfo?.allergies?.trim();

  const addApplication = () =>
    setApplications((a) => [
      ...a,
      { key: crypto.randomUUID(), type: 'medicacao', name: '' },
    ]);

  const updateApplication = (key: string, patch: Partial<ApplicationRow>) =>
    setApplications((a) => a.map((it) => (it.key === key ? { ...it, ...patch } : it)));

  const removeApplication = (key: string) =>
    setApplications((a) => a.filter((it) => it.key !== key));

  const addPrescriptionItem = () =>
    setPrescriptionItems((p) => [...p, { key: crypto.randomUUID(), description: '' }]);

  const updatePrescriptionItem = (key: string, patch: Partial<PrescriptionRow>) =>
    setPrescriptionItems((p) => p.map((it) => (it.key === key ? { ...it, ...patch } : it)));

  const removePrescriptionItem = (key: string) =>
    setPrescriptionItems((p) => p.filter((it) => it.key !== key));

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={appointment ? 'Atender — registrar prontuário' : 'Novo prontuário'}
      description={
        appointment
          ? `Atendendo ${appointment.pet_name} (${appointment.tutor_name})`
          : 'Registre a consulta com observações clínicas, aplicações e receituário.'
      }
      size="xl"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={onSubmit} loading={saveMut.isPending}>
            {appointment ? 'Concluir atendimento' : 'Salvar prontuário'}
          </Button>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5">
        {allergies && (
          <div className="flex items-start gap-3 p-3 rounded-xl bg-sun-100/70 border border-sun-200">
            <AlertTriangle size={18} className="text-sun-700 mt-0.5 flex-shrink-0" />
            <div className="text-sm">
              <p className="font-medium text-ink-700">Alergias registradas</p>
              <p className="text-ink-600 mt-0.5 leading-relaxed">{allergies}</p>
            </div>
          </div>
        )}

        {lastRecord && (
          <div className="text-xs text-ink-400 bg-cream-100/60 rounded-lg px-3 py-2">
            Último atendimento em{' '}
            <strong>{new Date(lastRecord.occurred_at).toLocaleDateString('pt-BR')}</strong>
            {lastRecord.diagnosis && <> — {lastRecord.diagnosis}</>}. Sinais vitais pré-preenchidos.
          </div>
        )}

        <Section title="Identificação">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <Select
                label="Pet *"
                value={form.pet_id}
                onChange={(e) => setForm({ ...form, pet_id: e.target.value })}
                options={pets.map((p) => ({
                  value: p.id,
                  label: `${p.name} — ${p.tutor?.full_name ?? ''}`,
                }))}
                placeholder="Selecione o pet"
                disabled={!!appointment}
              />
            </div>
            <Input
              label="Data/Hora"
              type="datetime-local"
              value={form.occurred_at}
              onChange={(e) => setForm({ ...form, occurred_at: e.target.value })}
            />
          </div>
        </Section>

        <Section title="Sinais vitais">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Input
              label="Peso (kg)"
              type="number"
              step="0.1"
              value={form.weight_kg}
              onChange={(e) => setForm({ ...form, weight_kg: e.target.value })}
            />
            <Input
              label="Temperatura"
              type="number"
              step="0.1"
              value={form.temperature}
              onChange={(e) => setForm({ ...form, temperature: e.target.value })}
            />
            <Input
              label="FC (bpm)"
              type="number"
              value={form.heart_rate}
              onChange={(e) => setForm({ ...form, heart_rate: e.target.value })}
            />
            <Input
              label="FR (rpm)"
              type="number"
              value={form.respiratory_rate}
              onChange={(e) => setForm({ ...form, respiratory_rate: e.target.value })}
            />
          </div>
        </Section>

        <Section title="Avaliação">
          <div className="space-y-4">
            <Textarea label="Anamnese" value={form.anamnesis} onChange={(e) => setForm({ ...form, anamnesis: e.target.value })} />
            <Textarea label="Sintomas / queixa" value={form.symptoms} onChange={(e) => setForm({ ...form, symptoms: e.target.value })} />
            <Textarea label="Diagnóstico" value={form.diagnosis} onChange={(e) => setForm({ ...form, diagnosis: e.target.value })} />
            <Textarea label="Conduta / Tratamento" value={form.treatment} onChange={(e) => setForm({ ...form, treatment: e.target.value })} />
          </div>
        </Section>

        <Section
          title="Aplicações"
          description="Vacinas, vermífugos, antipulgas, soro, procedimentos feitos hoje."
          action={
            <button
              type="button"
              onClick={addApplication}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:text-brand-800"
            >
              <Plus size={14} /> Adicionar
            </button>
          }
        >
          {applications.length === 0 ? (
            <p className="text-sm text-ink-400">Nada aplicado neste atendimento.</p>
          ) : (
            <div className="space-y-3">
              {applications.map((a) => (
                <div key={a.key} className="grid grid-cols-12 gap-2 items-start">
                  <div className="col-span-12 sm:col-span-3">
                    <Select
                      value={a.type}
                      onChange={(e) =>
                        updateApplication(a.key, { type: e.target.value as ApplicationType })
                      }
                      options={Object.entries(APPLICATION_TYPE_LABEL).map(([value, label]) => ({
                        value,
                        label,
                      }))}
                    />
                  </div>
                  <div className="col-span-12 sm:col-span-4">
                    <Input
                      placeholder="Nome do produto / procedimento"
                      value={a.name}
                      onChange={(e) => updateApplication(a.key, { name: e.target.value })}
                    />
                  </div>
                  <div className="col-span-6 sm:col-span-2">
                    <Input
                      placeholder="Dose"
                      value={a.dose ?? ''}
                      onChange={(e) => updateApplication(a.key, { dose: e.target.value })}
                    />
                  </div>
                  <div className="col-span-6 sm:col-span-2">
                    <Input
                      type="date"
                      value={a.next_application_at ?? ''}
                      onChange={(e) =>
                        updateApplication(a.key, { next_application_at: e.target.value })
                      }
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeApplication(a.key)}
                    className="col-span-12 sm:col-span-1 h-11 w-full sm:w-11 rounded-xl border border-cream-300 text-ink-400 hover:text-red-600 hover:border-red-300 flex items-center justify-center transition-colors"
                    aria-label="Remover aplicação"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </Section>

        <Section
          title="Receituário"
          description="Medicamentos prescritos para o tutor seguir em casa."
          action={
            <button
              type="button"
              onClick={addPrescriptionItem}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-700 hover:text-brand-800"
            >
              <Plus size={14} /> Adicionar item
            </button>
          }
        >
          {prescriptionItems.length === 0 ? (
            <p className="text-sm text-ink-400">Sem prescrições nesta consulta.</p>
          ) : (
            <div className="space-y-3">
              {prescriptionItems.map((p) => (
                <div
                  key={p.key}
                  className="grid grid-cols-12 gap-2 p-3 rounded-xl bg-cream-50 border border-cream-200"
                >
                  <div className="col-span-12">
                    <Input
                      placeholder="Medicamento (ex: Amoxicilina 500mg)"
                      value={p.description}
                      onChange={(e) => updatePrescriptionItem(p.key, { description: e.target.value })}
                    />
                  </div>
                  <div className="col-span-12 sm:col-span-3">
                    <Input
                      placeholder="Posologia"
                      value={p.dosage ?? ''}
                      onChange={(e) => updatePrescriptionItem(p.key, { dosage: e.target.value })}
                    />
                  </div>
                  <div className="col-span-12 sm:col-span-3">
                    <Input
                      placeholder="Frequência (12/12h)"
                      value={p.frequency ?? ''}
                      onChange={(e) => updatePrescriptionItem(p.key, { frequency: e.target.value })}
                    />
                  </div>
                  <div className="col-span-6 sm:col-span-2">
                    <Input
                      placeholder="Duração"
                      value={p.duration ?? ''}
                      onChange={(e) => updatePrescriptionItem(p.key, { duration: e.target.value })}
                    />
                  </div>
                  <div className="col-span-6 sm:col-span-3 flex gap-2">
                    <Input
                      placeholder="Qtd"
                      type="number"
                      step="0.5"
                      value={p.quantity ?? ''}
                      onChange={(e) =>
                        updatePrescriptionItem(p.key, {
                          quantity: e.target.value ? Number(e.target.value) : null,
                        })
                      }
                    />
                    <button
                      type="button"
                      onClick={() => removePrescriptionItem(p.key)}
                      className="h-11 w-11 rounded-xl border border-cream-300 bg-white text-ink-400 hover:text-red-600 hover:border-red-300 flex items-center justify-center transition-colors flex-shrink-0"
                      aria-label="Remover item"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="col-span-12">
                    <Input
                      placeholder="Instruções (jejum, com água, etc.)"
                      value={p.instructions ?? ''}
                      onChange={(e) => updatePrescriptionItem(p.key, { instructions: e.target.value })}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-3">
            <Textarea
              label="Observações da receita"
              value={form.prescription_notes}
              onChange={(e) => setForm({ ...form, prescription_notes: e.target.value })}
              placeholder="Notas gerais sobre o tratamento..."
            />
          </div>
        </Section>
      </form>
    </Dialog>
  );
}

function Section({
  title,
  description,
  action,
  children,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="border-t border-cream-200 pt-5 first:border-0 first:pt-0">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h3 className="text-sm font-semibold text-ink-700">{title}</h3>
          {description && <p className="text-xs text-ink-400 mt-0.5">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}
