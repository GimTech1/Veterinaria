import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Dialog } from '@/components/ui/Dialog';
import { tutorService } from '@/features/tutors/api';
import type { Tutor } from '@/types';

interface TutorFormProps {
  open: boolean;
  onClose: () => void;
  tutor?: Tutor | null;
}

const empty = {
  full_name: '',
  email: '',
  phone: '',
  document: '',
  address_street: '',
  address_number: '',
  address_district: '',
  address_city: '',
  address_state: '',
  address_zip: '',
  notes: '',
};

export function TutorForm({ open, onClose, tutor }: TutorFormProps) {
  const qc = useQueryClient();
  const [form, setForm] = useState(empty);

  useEffect(() => {
    if (tutor) {
      setForm({
        full_name: tutor.full_name ?? '',
        email: tutor.email ?? '',
        phone: tutor.phone ?? '',
        document: tutor.document ?? '',
        address_street: tutor.address_street ?? '',
        address_number: tutor.address_number ?? '',
        address_district: tutor.address_district ?? '',
        address_city: tutor.address_city ?? '',
        address_state: tutor.address_state ?? '',
        address_zip: tutor.address_zip ?? '',
        notes: tutor.notes ?? '',
      });
    } else {
      setForm(empty);
    }
  }, [tutor, open]);

  const saveMut = useMutation({
    mutationFn: async () => {
      const payload = {
        full_name: form.full_name,
        phone: form.phone,
        email: form.email || null,
        document: form.document || null,
        birth_date: null as string | null,
        address_street: form.address_street || null,
        address_number: form.address_number || null,
        address_complement: null as string | null,
        address_district: form.address_district || null,
        address_city: form.address_city || null,
        address_state: form.address_state || null,
        address_zip: form.address_zip || null,
        notes: form.notes || null,
      };
      if (tutor) return tutorService.update(tutor.id, payload);
      return tutorService.create(payload);
    },
    onSuccess: () => {
      toast.success(tutor ? 'Tutor atualizado.' : 'Tutor cadastrado.');
      qc.invalidateQueries({ queryKey: ['tutors'] });
      onClose();
    },
    onError: () => toast.error('Não consegui salvar. Tente novamente.'),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.full_name.trim() || !form.phone.trim()) {
      toast.error('Nome e telefone são obrigatórios.');
      return;
    }
    saveMut.mutate();
  };

  const set = (k: keyof typeof form) => (e: { target: { value: string } }) =>
    setForm({ ...form, [k]: e.target.value });

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={tutor ? 'Editar tutor' : 'Novo tutor'}
      description="Cadastre os dados de contato e endereço do responsável pelo pet."
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button onClick={onSubmit} loading={saveMut.isPending}>
            Salvar
          </Button>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Nome completo *" value={form.full_name} onChange={set('full_name')} required />
          <Input label="Telefone *" value={form.phone} onChange={set('phone')} placeholder="(00) 00000-0000" required />
          <Input label="E-mail" type="email" value={form.email} onChange={set('email')} />
          <Input label="CPF / Documento" value={form.document} onChange={set('document')} />
        </div>
        <div className="text-xs uppercase tracking-widest text-ink-400 pt-2">Endereço</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <Input label="Logradouro" value={form.address_street} onChange={set('address_street')} />
          </div>
          <Input label="Número" value={form.address_number} onChange={set('address_number')} />
          <Input label="Bairro" value={form.address_district} onChange={set('address_district')} />
          <Input label="Cidade" value={form.address_city} onChange={set('address_city')} />
          <div className="grid grid-cols-2 gap-3">
            <Input label="UF" value={form.address_state} onChange={set('address_state')} maxLength={2} />
            <Input label="CEP" value={form.address_zip} onChange={set('address_zip')} />
          </div>
        </div>
        <Textarea label="Observações" value={form.notes} onChange={set('notes')} />
      </form>
    </Dialog>
  );
}
