import { useState, type FormEvent, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Scissors, Pencil, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Dialog } from '@/components/ui/Dialog';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { EmptyState } from '@/components/ui/EmptyState';
import { serviceCatalogService } from '@/features/service-catalog/api';
import { SERVICE_CATEGORY_LABEL } from '@/lib/constants';
import { formatCurrency } from '@/lib/utils';
import type { Service, ServiceCategory } from '@/types';

export function ServicesPage() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Service | null>(null);

  const { data = [], isLoading } = useQuery({
    queryKey: ['services'],
    queryFn: serviceCatalogService.list,
  });

  return (
    <div>
      <PageHeader
        title="Serviços"
        description="Catálogo de serviços oferecidos: banho, tosa, consultas, hospedagem e mais."
        action={
          <Button leftIcon={<Plus size={16} />} onClick={() => { setEditing(null); setOpen(true); }}>
            Novo serviço
          </Button>
        }
      />

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="surface p-5 shadow-soft">
              <div className="skeleton h-4 w-2/3 rounded mb-2" />
              <div className="skeleton h-3 w-1/3 rounded" />
            </div>
          ))}
        </div>
      ) : data.length === 0 ? (
        <Card>
          <EmptyState
            illustration={<Scissors size={36} />}
            title="Comece pelo básico do petshop"
            description="Banho médio porte, banho grande, tosa higiênica… cadastrando aqui você vende com 1 clique no PDV."
            action={<Button leftIcon={<Plus size={16} />} onClick={() => setOpen(true)}>Criar primeiro serviço</Button>}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {data.map((s) => (
            <Card key={s.id} className="p-5 hover:shadow-lift transition-shadow">
              <div className="flex items-start justify-between gap-2 mb-2">
                <Badge tone="gold">{SERVICE_CATEGORY_LABEL[s.category]}</Badge>
                <button
                  onClick={() => { setEditing(s); setOpen(true); }}
                  className="text-ink-300 hover:text-ink-600 p-1"
                  title="Editar"
                >
                  <Pencil size={14} />
                </button>
              </div>
              <h3 className="font-display text-lg text-ink-700">{s.name}</h3>
              {s.description && <p className="text-sm text-ink-400 mt-1 line-clamp-2">{s.description}</p>}
              <div className="flex items-end justify-between mt-4 pt-4 border-t border-cream-200">
                <span className="text-xs text-ink-400 tabular-nums">{s.duration_minutes} min</span>
                <span className="font-display text-xl text-brand-700 tabular-nums">{formatCurrency(s.price)}</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ServiceForm open={open} onClose={() => setOpen(false)} service={editing} />
    </div>
  );
}

function ServiceForm({
  open,
  onClose,
  service,
}: {
  open: boolean;
  onClose: () => void;
  service: Service | null;
}) {
  const qc = useQueryClient();
  const [name, setName] = useState('');
  const [category, setCategory] = useState<ServiceCategory>('banho');
  const [price, setPrice] = useState('');
  const [duration, setDuration] = useState('30');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (service) {
      setName(service.name);
      setCategory(service.category);
      setPrice(String(service.price));
      setDuration(String(service.duration_minutes));
      setDescription(service.description ?? '');
    } else {
      setName('');
      setCategory('banho');
      setPrice('');
      setDuration('30');
      setDescription('');
    }
  }, [service, open]);

  const saveMut = useMutation({
    mutationFn: async () => {
      const payload = {
        name,
        category,
        price: Number(price) || 0,
        duration_minutes: Number(duration) || 30,
        description: description || null,
      };
      if (service) return serviceCatalogService.update(service.id, payload);
      return serviceCatalogService.create(payload);
    },
    onSuccess: () => {
      toast.success(service ? 'Serviço atualizado.' : 'Serviço criado.');
      qc.invalidateQueries({ queryKey: ['services'] });
      onClose();
    },
    onError: () => toast.error('Erro ao salvar.'),
  });

  const removeMut = useMutation({
    mutationFn: () => service ? serviceCatalogService.remove(service.id) : Promise.resolve(),
    onSuccess: () => {
      toast.success('Serviço removido.');
      qc.invalidateQueries({ queryKey: ['services'] });
      onClose();
    },
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!name) return toast.error('Informe o nome.');
    saveMut.mutate();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={service ? 'Editar serviço' : 'Novo serviço'}
      size="md"
      footer={
        <>
          {service && (
            <Button variant="ghost" leftIcon={<Trash2 size={14} />} onClick={() => removeMut.mutate()}>
              Excluir
            </Button>
          )}
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={onSubmit} loading={saveMut.isPending}>Salvar</Button>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <Input label="Nome *" value={name} onChange={(e) => setName(e.target.value)} placeholder="Banho médio porte" />
        <Select
          label="Categoria"
          value={category}
          onChange={(e) => setCategory(e.target.value as ServiceCategory)}
          options={Object.entries(SERVICE_CATEGORY_LABEL).map(([value, label]) => ({ value, label }))}
        />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Preço (R$)" type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} />
          <Input label="Duração (min)" type="number" value={duration} onChange={(e) => setDuration(e.target.value)} />
        </div>
        <Textarea label="Descrição" value={description} onChange={(e) => setDescription(e.target.value)} />
      </form>
    </Dialog>
  );
}
