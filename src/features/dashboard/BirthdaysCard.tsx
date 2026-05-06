import { Link } from 'react-router-dom';
import { Cake } from 'lucide-react';
import { Card, CardHeader } from '@/components/ui/Card';
import { Avatar } from '@/components/ui/Avatar';
import type { BirthdayPet } from '@/features/dashboard/api';
import { SPECIES_LABEL } from '@/lib/constants';

interface Props {
  birthdays: BirthdayPet[];
}

export function BirthdaysCard({ birthdays }: Props) {
  if (birthdays.length === 0) return null;

  return (
    <Card>
      <CardHeader
        title="Aniversariantes da quinzena"
        description={`${birthdays.length} pet${birthdays.length === 1 ? '' : 's'} fazendo aniversário`}
      />
      <ul className="px-2 pb-2">
        {birthdays.slice(0, 5).map((p) => (
          <li key={p.id}>
            <Link
              to={`/pets/${p.id}`}
              className="flex items-center gap-3 px-4 py-3 hover:bg-cream-100/60 rounded-xl transition-colors"
            >
              <div className="relative">
                <Avatar src={p.photo_url} name={p.name} size="md" />
                <span className="absolute -top-1 -right-1 h-5 w-5 rounded-full bg-sun-300 flex items-center justify-center text-[9px]">
                  <Cake size={10} className="text-ink-700" />
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-ink-700 truncate">
                  {p.name} <span className="text-ink-400 font-normal">faz {p.ageTurning}</span>
                </p>
                <p className="text-xs text-ink-400 truncate">
                  {SPECIES_LABEL[p.species]}
                  {p.tutor_name && ` • ${p.tutor_name}`}
                </p>
              </div>
              <span className="text-xs font-medium tabular-nums text-sun-700 bg-sun-100 px-2 py-1 rounded-full whitespace-nowrap">
                {labelDays(p.daysUntil)}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function labelDays(d: number): string {
  if (d === 0) return 'hoje 🎂';
  if (d === 1) return 'amanhã';
  if (d < 7) return `em ${d} dias`;
  return `em ${d}d`;
}
