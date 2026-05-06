import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Dialog } from '@/components/ui/Dialog';
import { petService } from '@/features/pets/api';
import { appointmentService } from '@/features/appointments/api';
import type { Appointment, AppointmentType } from '@/types';
import { APPOINTMENT_TYPE_LABEL } from '@/lib/constants';

interface Props {
  open: boolean;
  onClose: () => void;
  appointment?: Appointment | null;
  defaultDate?: Date;
  defaultPetId?: string;
}

const empty = {
  pet_id: '',
  vet_id: null as string | null,
  scheduled_at: '',
  duration_minutes: 30,
  type: 'consulta' as AppointmentType,
  reason: '',
  notes: '',
  price: '',
};

function toLocalInput(d: Date) {
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60_000).toISOString().slice(0, 16);
}

export function AppointmentForm({ open, onClose, appointment, defaultDate, defaultPetId }: Props) {
  const qc = useQueryClient();
  const [form, setForm] = useState(empty);

  const { data: pets = [] } = useQuery({
    queryKey: ['pets', 'all'],
    queryFn: () => petService.list(),
    enabled: open,
  });

  useEffect(() => {
    if (appointment) {
      setForm({
        pet_id: appointment.pet_id,
        vet_id: appointment.vet_id,
        scheduled_at: toLocalInput(new Date(appointment.scheduled_at)),
        duration_minutes: appointment.duration_minutes,
        type: appointment.type,
        reason: appointment.reason ?? '',
        notes: appointment.notes ?? '',
        price: appointment.price ? String(appointment.price) : '',
      });
    } else {
      setForm({
        ...empty,
        pet_id: defaultPetId ?? '',
        scheduled_at: toLocalInput(defaultDate ?? new Date()),
      });
    }
  }, [appointment, open, defaultDate, defaultPetId]);

  const saveMut = useMutation({
    mutationFn: async () => {
      const payload = {
        pet_id: form.pet_id,
        vet_id: form.vet_id,
        scheduled_at: new Date(form.scheduled_at).toISOString(),
        duration_minutes: Number(form.duration_minutes) || 30,
        type: form.type,
        reason: form.reason || null,
        notes: form.notes || null,
        price: form.price ? Number(form.price) : null,
      };
      if (appointment) return appointmentService.update(appointment.id, payload);
      return appointmentService.create(payload);
    },
    onSuccess: () => {
      const pet = pets.find((p) => p.id === form.pet_id);
      const petName = pet?.name ?? 'Pet';
      toast.success(
        appointment
          ? `Agendamento de ${petName} atualizado.`
          : `${petName} marcado na agenda.`,
      );
      qc.invalidateQueries({ queryKey: ['appointments'] });
      onClose();
    },
    onError: () => toast.error('Erro ao salvar.'),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.pet_id || !form.scheduled_at) {
      toast.error('Selecione pet e horário.');
      return;
    }
    saveMut.mutate();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={appointment ? 'Editar agendamento' : 'Novo agendamento'}
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={onSubmit} loading={saveMut.isPending}>Salvar</Button>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Select
          label="Pet *"
          value={form.pet_id}
          onChange={(e) => setForm({ ...form, pet_id: e.target.value })}
          options={pets.map((p) => ({
            value: p.id,
            label: `${p.name} — ${p.tutor?.full_name ?? 'sem tutor'}`,
          }))}
          placeholder="Selecione o pet"
          required
        />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <Input
              label="Data e horário *"
              type="datetime-local"
              value={form.scheduled_at}
              onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })}
              required
            />
          </div>
          <Input
            label="Duração (min)"
            type="number"
            value={form.duration_minutes}
            onChange={(e) => setForm({ ...form, duration_minutes: Number(e.target.value) })}
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Tipo *"
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value as AppointmentType })}
            options={Object.entries(APPOINTMENT_TYPE_LABEL).map(([value, label]) => ({ value, label }))}
          />
          <Input
            label="Valor (R$)"
            type="number"
            step="0.01"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
          />
        </div>
        <Input
          label="Motivo / queixa"
          value={form.reason}
          onChange={(e) => setForm({ ...form, reason: e.target.value })}
        />
        <Textarea
          label="Observações"
          value={form.notes}
          onChange={(e) => setForm({ ...form, notes: e.target.value })}
        />
      </form>
    </Dialog>
  );
}
