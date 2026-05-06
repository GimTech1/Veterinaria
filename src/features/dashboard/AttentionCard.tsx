import { Link } from 'react-router-dom';
import { AlertCircle, Syringe } from 'lucide-react';
import { Card, CardHeader } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import type { AttentionItem } from '@/features/dashboard/api';

interface Props {
  items: AttentionItem[];
}

export function AttentionCard({ items }: Props) {
  return (
    <Card>
      <CardHeader
        title="Precisa de atenção"
        description="Pets com retorno atrasado ou vacina vencida"
      />
      {items.length === 0 ? (
        <div className="px-6 pb-6">
          <p className="text-sm text-ink-400">
            Tudo em dia. Os pets cadastrados estão com vacinas e retornos no prazo.
          </p>
        </div>
      ) : (
        <ul className="px-2 pb-2">
          {items.map((it) => {
            const Icon = it.reason === 'vacina_vencida' ? Syringe : AlertCircle;
            const tone =
              it.reason === 'vacina_vencida'
                ? 'text-sun-700 bg-sun-100'
                : 'text-brand-700 bg-brand-50';
            return (
              <li key={`${it.pet.id}-${it.reason}`}>
                <Link
                  to={`/pets/${it.pet.id}`}
                  className="flex items-center gap-3 px-4 py-3 hover:bg-cream-100/60 rounded-xl transition-colors"
                >
                  <div className="relative">
                    <Avatar src={it.pet.photo_url} name={it.pet.name} size="md" />
                    <span className={`absolute -bottom-1 -right-1 h-5 w-5 rounded-full ${tone} flex items-center justify-center ring-2 ring-white`}>
                      <Icon size={10} />
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-ink-700 truncate">{it.pet.name}</p>
                    <p className="text-xs text-ink-400 truncate">
                      {it.pet.tutor_name && `${it.pet.tutor_name} • `}
                      {it.detail}
                    </p>
                  </div>
                  <span className="text-xs text-ink-400 hidden sm:inline">→</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
