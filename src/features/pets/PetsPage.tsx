import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Plus, Search, PawPrint } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { FloatingActionButton } from '@/components/ui/FloatingActionButton';
import { petService } from '@/features/pets/api';
import { calcAge } from '@/lib/utils';
import { SPECIES_LABEL, SPECIES_ACCENT } from '@/lib/constants';
import { PetForm } from './PetForm';

export function PetsPage() {
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);

  const { data = [], isLoading } = useQuery({
    queryKey: ['pets', { search }],
    queryFn: () => petService.list(search),
  });

  return (
    <div>
      <PageHeader
        title="Pets"
        description="Todos os pacientes cadastrados na clínica."
        action={
          <Button leftIcon={<Plus size={16} />} onClick={() => setOpen(true)}>
            Novo pet
          </Button>
        }
      />

      <div className="mb-4 max-w-sm">
        <Input
          placeholder="Buscar por nome"
          leftIcon={<Search size={16} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="surface p-5 shadow-soft">
              <div className="flex items-center gap-3">
                <div className="skeleton h-14 w-14 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-2/3 rounded" />
                  <div className="skeleton h-3 w-1/2 rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : data.length === 0 ? (
        <EmptyState
          illustration={<PawPrint size={36} />}
          title="Nenhum pet por aqui ainda"
          description="Comece cadastrando o tutor — depois o pet vira numa boa."
          action={
            <Button leftIcon={<Plus size={16} />} onClick={() => setOpen(true)}>
              Cadastrar primeiro pet
            </Button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {data.map((pet) => {
            const accent = SPECIES_ACCENT[pet.species];
            return (
              <Link
                key={pet.id}
                to={`/pets/${pet.id}`}
                className="relative surface shadow-soft lift-on-hover overflow-hidden animate-fade-in"
              >
                <span className={`absolute left-0 top-0 bottom-0 w-1 ${accent.ribbon}`} aria-hidden />
                <div className="p-5 pl-6">
                  <div className="flex items-start gap-3">
                    <Avatar src={pet.photo_url} name={pet.name} size="lg" />
                    <div className="flex-1 min-w-0">
                      <h3 className="font-display text-lg font-semibold text-ink-700 truncate">
                        {pet.name}
                      </h3>
                      <p className="text-xs text-ink-400 truncate">
                        {pet.breed ?? SPECIES_LABEL[pet.species]}
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-cream-200 flex items-center justify-between gap-2">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${accent.chip}`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${accent.dot}`} />
                      {SPECIES_LABEL[pet.species]} • {calcAge(pet.birth_date)}
                    </span>
                    <span className="text-xs text-ink-400 truncate">
                      {pet.tutor?.full_name ?? '—'}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <PetForm open={open} onClose={() => setOpen(false)} />

      <FloatingActionButton
        icon={<Plus size={24} strokeWidth={2} />}
        label="Novo pet"
        onClick={() => setOpen(true)}
      />
    </div>
  );
}
