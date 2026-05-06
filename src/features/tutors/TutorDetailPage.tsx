import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Pencil, Phone, Mail, MapPin, Trash2, PawPrint, Plus } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { tutorService } from '@/features/tutors/api';
import { petService } from '@/features/pets/api';
import { formatPhone, calcAge } from '@/lib/utils';
import { SPECIES_LABEL } from '@/lib/constants';
import { TutorForm } from './TutorForm';

export function TutorDetailPage() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [editing, setEditing] = useState(false);

  const { data: tutor, isLoading } = useQuery({
    queryKey: ['tutor', id],
    queryFn: () => tutorService.get(id),
    enabled: !!id,
  });

  const { data: pets = [] } = useQuery({
    queryKey: ['pets', 'by-tutor', id],
    queryFn: () => petService.listByTutor(id),
    enabled: !!id,
  });

  const removeMut = useMutation({
    mutationFn: () => tutorService.remove(id),
    onSuccess: () => {
      toast.success('Tutor removido.');
      qc.invalidateQueries({ queryKey: ['tutors'] });
      navigate('/tutores');
    },
    onError: () => toast.error('Não foi possível remover (talvez tenha pets vinculados).'),
  });

  if (isLoading || !tutor) {
    return (
      <div className="surface p-6 shadow-soft">
        <div className="skeleton h-6 w-1/3 rounded mb-3" />
        <div className="skeleton h-4 w-1/2 rounded" />
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        breadcrumbs={[
          { label: 'Tutores', to: '/tutores' },
          { label: tutor.full_name },
        ]}
        title={tutor.full_name}
        description={`Tutor desde ${new Date(tutor.created_at).toLocaleDateString('pt-BR')}`}
        action={
          <>
            <Button variant="outline" leftIcon={<Pencil size={14} />} onClick={() => setEditing(true)}>
              Editar
            </Button>
            <Button
              variant="ghost"
              leftIcon={<Trash2 size={14} />}
              onClick={() => {
                if (confirm('Remover este tutor? Esta ação não pode ser desfeita.')) {
                  removeMut.mutate();
                }
              }}
            >
              Excluir
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-1">
          <CardHeader title="Contato" />
          <CardBody className="space-y-3 pt-0 text-sm">
            <Row icon={<Phone size={14} />} label="Telefone">
              {formatPhone(tutor.phone)}
            </Row>
            <Row icon={<Mail size={14} />} label="E-mail">
              {tutor.email || '—'}
            </Row>
            <Row icon={<MapPin size={14} />} label="Endereço">
              {tutor.address_street
                ? `${tutor.address_street}, ${tutor.address_number ?? 's/n'} — ${tutor.address_city ?? ''}/${tutor.address_state ?? ''}`
                : '—'}
            </Row>
            {tutor.notes && (
              <div className="pt-3 border-t border-ivory-200">
                <p className="text-xs uppercase tracking-widest text-ink-400 mb-1">Observações</p>
                <p className="text-ink-600 leading-relaxed">{tutor.notes}</p>
              </div>
            )}
          </CardBody>
        </Card>

        <div className="lg:col-span-2">
          <Card>
            <CardHeader
              title="Pets"
              description={`${pets.length} pet${pets.length === 1 ? '' : 's'} cadastrado${pets.length === 1 ? '' : 's'}`}
              action={
                <Link to="/pets" className="text-sm text-brand-700 font-medium hover:underline">
                  <span className="inline-flex items-center gap-1.5">
                    <Plus size={14} /> Novo pet
                  </span>
                </Link>
              }
            />
            <div className="px-2 pb-2">
              {pets.length === 0 ? (
                <p className="text-sm text-ink-400 py-8 text-center">Sem pets cadastrados ainda.</p>
              ) : (
                <ul className="divide-y divide-ivory-200">
                  {pets.map((p) => (
                    <li key={p.id}>
                      <Link
                        to={`/pets/${p.id}`}
                        className="flex items-center gap-3 px-4 py-3 hover:bg-ivory-100/60 rounded-xl transition-colors"
                      >
                        <Avatar src={p.photo_url} name={p.name} size="md" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-ink-700 truncate flex items-center gap-2">
                            {p.name}
                            <Badge tone="gold">{SPECIES_LABEL[p.species]}</Badge>
                          </p>
                          <p className="text-xs text-ink-400 truncate">
                            {p.breed ?? '—'} • {calcAge(p.birth_date)}
                          </p>
                        </div>
                        <PawPrint size={16} className="text-ink-300" />
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Card>
        </div>
      </div>

      <TutorForm open={editing} onClose={() => setEditing(false)} tutor={tutor} />
    </div>
  );
}

function Row({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <span className="text-ink-300 mt-0.5">{icon}</span>
      <div className="flex-1 min-w-0">
        <p className="text-[11px] uppercase tracking-widest text-ink-400">{label}</p>
        <p className="text-ink-600 truncate">{children}</p>
      </div>
    </div>
  );
}
