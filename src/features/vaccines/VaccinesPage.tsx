import { useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format, isBefore, addDays } from 'date-fns';
import { Plus, Syringe } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { EmptyState } from '@/components/ui/EmptyState';
import { petService } from '@/features/pets/api';
import { vaccineService } from '@/features/vaccines/api';

export function VaccinesPage() {
  const [open, setOpen] = useState(false);
  const { data: vaccines = [], isLoading } = useQuery({
    queryKey: ['vaccines', 'all'],
    queryFn: () => vaccineService.list(),
  });

  const upcoming = vaccines.filter(
    (v) => v.next_dose_at && isBefore(new Date(v.next_dose_at), addDays(new Date(), 30)),
  );

  return (
    <div>
      <PageHeader
        title="Vacinas"
        description="Acompanhe aplicações e próximos reforços."
        action={
          <Button leftIcon={<Plus size={16} />} onClick={() => setOpen(true)}>
            Aplicar vacina
          </Button>
        }
      />

      {upcoming.length > 0 && (
        <Card className="mb-4">
          <CardHeader title="Próximas aplicações" description="Vacinas com reforço nos próximos 30 dias" />
          <ul className="divide-y divide-ivory-200">
            {upcoming.slice(0, 6).map((v) => (
              <li key={v.id} className="px-6 py-3 flex items-center justify-between gap-3">
                <span className="text-sm text-ink-700 truncate">
                  {v.name} {v.pet?.name ? `— ${v.pet.name}` : ''}
                </span>
                <Badge tone="warning">
                  {v.next_dose_at && format(new Date(v.next_dose_at), 'dd/MM')}
                </Badge>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card>
        <CardHeader title="Histórico de vacinas" description={`${vaccines.length} aplicação${vaccines.length === 1 ? '' : 'ões'}`} />
        {isLoading ? (
          <div className="p-6 space-y-3">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="skeleton h-12 rounded-xl" />
            ))}
          </div>
        ) : vaccines.length === 0 ? (
          <EmptyState
            illustration={<Syringe size={36} />}
            title="Nenhuma vacina registrada ainda"
            description="Registrar vacinas garante o acompanhamento de reforços e o sossego dos tutores."
            action={<Button leftIcon={<Plus size={16} />} onClick={() => setOpen(true)}>Registrar primeira</Button>}
          />
        ) : (
          <ul className="divide-y divide-ivory-200">
            {vaccines.map((v) => (
              <li key={v.id} className="px-6 py-4 flex items-center gap-4">
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <Avatar name={v.pet?.name ?? '?'} size="md" />
                  <div className="min-w-0">
                    <p className="font-medium text-ink-700 truncate">{v.name}</p>
                    <p className="text-xs text-ink-400 truncate">
                      {v.pet?.name ?? 'Pet removido'} • {v.manufacturer ?? '—'}
                    </p>
                  </div>
                </div>
                <div className="text-right text-xs">
                  <p className="text-ink-600">Aplicada {format(new Date(v.applied_at), 'dd/MM/yyyy')}</p>
                  {v.next_dose_at && (
                    <p className="text-amber-600 mt-0.5">Próx: {format(new Date(v.next_dose_at), 'dd/MM/yyyy')}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <VaccineForm open={open} onClose={() => setOpen(false)} />
    </div>
  );
}

function VaccineForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const qc = useQueryClient();
  const [pet_id, setPetId] = useState('');
  const [name, setName] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [batch, setBatch] = useState('');
  const [applied_at, setAppliedAt] = useState(new Date().toISOString().slice(0, 10));
  const [next_dose_at, setNextDose] = useState('');
  const [notes, setNotes] = useState('');

  const { data: pets = [] } = useQuery({
    queryKey: ['pets', 'all'],
    queryFn: () => petService.list(),
    enabled: open,
  });

  const mut = useMutation({
    mutationFn: () =>
      vaccineService.create({
        pet_id,
        vet_id: null,
        name,
        manufacturer: manufacturer || null,
        batch: batch || null,
        applied_at,
        next_dose_at: next_dose_at || null,
        notes: notes || null,
      }),
    onSuccess: () => {
      const pet = pets.find((p) => p.id === pet_id);
      toast.success(pet ? `${pet.name} ficou em dia com ${name}.` : 'Vacina registrada.');
      qc.invalidateQueries({ queryKey: ['vaccines'] });
      qc.invalidateQueries({ queryKey: ['dashboard'] });
      onClose();
    },
    onError: () => toast.error('Erro ao salvar.'),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!pet_id || !name || !applied_at) return toast.error('Preencha pet, nome e data.');
    mut.mutate();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Nova vacina"
      size="md"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={onSubmit} loading={mut.isPending}>Salvar</Button>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Select
          label="Pet *"
          value={pet_id}
          onChange={(e) => setPetId(e.target.value)}
          options={pets.map((p) => ({ value: p.id, label: `${p.name} — ${p.tutor?.full_name ?? ''}` }))}
          placeholder="Selecione"
        />
        <Input label="Vacina *" value={name} onChange={(e) => setName(e.target.value)} placeholder="V8, V10, Antirrábica..." />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Fabricante" value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} />
          <Input label="Lote" value={batch} onChange={(e) => setBatch(e.target.value)} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input label="Aplicada em *" type="date" value={applied_at} onChange={(e) => setAppliedAt(e.target.value)} />
          <Input label="Próxima dose" type="date" value={next_dose_at} onChange={(e) => setNextDose(e.target.value)} />
        </div>
        <Textarea label="Observações" value={notes} onChange={(e) => setNotes(e.target.value)} />
      </form>
    </Dialog>
  );
}
