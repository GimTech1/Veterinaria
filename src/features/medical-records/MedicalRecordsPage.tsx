import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Plus, Stethoscope } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import { Select } from '@/components/ui/Select';
import { EmptyState } from '@/components/ui/EmptyState';
import { petService } from '@/features/pets/api';
import { medicalRecordService } from '@/features/medical-records/api';
import { MedicalRecordForm } from './MedicalRecordForm';

export function MedicalRecordsPage() {
  const [petId, setPetId] = useState('');
  const [open, setOpen] = useState(false);

  const { data: pets = [] } = useQuery({ queryKey: ['pets', 'all'], queryFn: () => petService.list() });
  const { data: records = [], isLoading } = useQuery({
    queryKey: ['medical-records', 'pet', petId],
    queryFn: () => (petId ? medicalRecordService.listByPet(petId) : Promise.resolve([])),
    enabled: !!petId,
  });

  const selectedPet = pets.find((p) => p.id === petId);

  return (
    <div>
      <PageHeader
        title="Prontuários"
        description="Histórico clínico e registros de consulta."
        action={
          <Button leftIcon={<Plus size={16} />} onClick={() => setOpen(true)}>
            Novo prontuário
          </Button>
        }
      />

      <div className="mb-4 max-w-md">
        <Select
          value={petId}
          onChange={(e) => setPetId(e.target.value)}
          options={pets.map((p) => ({ value: p.id, label: `${p.name} — ${p.tutor?.full_name ?? ''}` }))}
          placeholder="Selecione um pet para ver o prontuário"
        />
      </div>

      {!petId ? (
        <Card>
          <EmptyState
            illustration={<Stethoscope size={36} />}
            title="Escolha um pet pra ver o histórico"
            description="Cada pet tem seu próprio prontuário com consultas, sinais vitais e prescrições."
          />
        </Card>
      ) : isLoading ? (
        <Card className="p-6 space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="skeleton h-20 rounded-xl" />
          ))}
        </Card>
      ) : records.length === 0 ? (
        <Card>
          <EmptyState
            illustration={<Stethoscope size={36} />}
            title={`${selectedPet?.name ?? 'Esse pet'} ainda não tem consulta registrada`}
            description="Crie o primeiro prontuário pra começar a construir o histórico clínico."
            action={<Button leftIcon={<Plus size={16} />} onClick={() => setOpen(true)}>Registrar primeiro</Button>}
          />
        </Card>
      ) : (
        <div className="space-y-3">
          {selectedPet && (
            <div className="flex items-center gap-3">
              <Avatar src={selectedPet.photo_url} name={selectedPet.name} size="md" />
              <div>
                <Link to={`/pets/${selectedPet.id}`} className="font-display text-lg text-ink-700 hover:underline">
                  {selectedPet.name}
                </Link>
                <p className="text-xs text-ink-400">{selectedPet.tutor?.full_name}</p>
              </div>
            </div>
          )}
          {records.map((r) => (
            <Card key={r.id} className="p-5">
              <div className="flex items-baseline justify-between mb-3">
                <h3 className="font-display text-lg text-ink-700">{r.diagnosis ?? 'Consulta'}</h3>
                <p className="text-xs text-ink-400">
                  {format(new Date(r.occurred_at), "dd 'de' MMM, yyyy 'às' HH:mm", { locale: ptBR })}
                </p>
              </div>
              {r.weight_kg !== null && r.weight_kg !== undefined && (
                <div className="flex flex-wrap gap-3 mb-3 text-xs text-ink-500">
                  <span>Peso: <strong>{r.weight_kg}kg</strong></span>
                  {r.temperature && <span>Temp: <strong>{r.temperature}°C</strong></span>}
                  {r.heart_rate && <span>FC: <strong>{r.heart_rate}bpm</strong></span>}
                  {r.respiratory_rate && <span>FR: <strong>{r.respiratory_rate}rpm</strong></span>}
                </div>
              )}
              <Section label="Sintomas" value={r.symptoms} />
              <Section label="Tratamento" value={r.treatment} />
              <Section label="Prescrição" value={r.prescription} />
            </Card>
          ))}
        </div>
      )}

      <MedicalRecordForm open={open} onClose={() => setOpen(false)} defaultPetId={petId} />
    </div>
  );
}

function Section({ label, value }: { label: string; value: string | null }) {
  if (!value) return null;
  return (
    <div className="mt-3 pt-3 border-t border-ivory-200">
      <p className="text-[11px] uppercase tracking-widest text-ink-400 mb-1">{label}</p>
      <p className="text-sm text-ink-600 leading-relaxed whitespace-pre-line">{value}</p>
    </div>
  );
}
