import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Plus, Search, Phone, Users } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { tutorService } from '@/features/tutors/api';
import type { Tutor } from '@/types';
import { formatPhone } from '@/lib/utils';
import { TutorForm } from './TutorForm';

export function TutorsPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Tutor | null>(null);
  const [open, setOpen] = useState(false);

  const { data = [], isLoading } = useQuery({
    queryKey: ['tutors', { search }],
    queryFn: () => tutorService.list(search),
  });

  const columns: Column<Tutor>[] = [
    {
      key: 'name',
      header: 'Tutor',
      sortValue: (t) => t.full_name,
      cell: (t) => (
        <div className="flex items-center gap-3">
          <Avatar name={t.full_name} size="md" />
          <div className="min-w-0">
            <p className="font-medium text-ink-700 truncate">{t.full_name}</p>
            <p className="text-xs text-ink-400 truncate">{t.email ?? '—'}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'phone',
      header: 'Telefone',
      sortValue: (t) => t.phone,
      cell: (t) => (
        <span className="inline-flex items-center gap-1.5">
          <Phone size={14} className="text-ink-300" />
          {formatPhone(t.phone)}
        </span>
      ),
    },
    {
      key: 'city',
      header: 'Cidade',
      sortValue: (t) => t.address_city ?? '',
      cell: (t) => t.address_city ?? '—',
      hideOnMobile: true,
    },
    {
      key: 'doc',
      header: 'Documento',
      cell: (t) => t.document ?? '—',
      hideOnMobile: true,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Tutores"
        description="Gerencie os responsáveis pelos pets atendidos."
        action={
          <Button
            leftIcon={<Plus size={16} />}
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
          >
            Novo tutor
          </Button>
        }
      />

      <div className="mb-4 max-w-sm">
        <Input
          placeholder="Buscar por nome, telefone ou e-mail"
          leftIcon={<Search size={16} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <DataTable
        loading={isLoading}
        columns={columns}
        data={data}
        rowKey={(t) => t.id}
        onRowClick={(t) => navigate(`/tutores/${t.id}`)}
        emptyState={
          <EmptyState
            illustration={<Users size={36} />}
            title="Sem tutores ainda"
            description="O fluxo começa aqui: cadastra o tutor, depois associa os pets dele."
            action={
              <Button leftIcon={<Plus size={16} />} onClick={() => setOpen(true)}>
                Cadastrar primeiro tutor
              </Button>
            }
          />
        }
      />

      <TutorForm open={open} onClose={() => setOpen(false)} tutor={editing} />
    </div>
  );
}
