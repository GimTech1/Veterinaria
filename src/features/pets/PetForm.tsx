import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Camera, ImagePlus, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { PhotoCaptureModal } from './PhotoCaptureModal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Dialog } from '@/components/ui/Dialog';
import { tutorService } from '@/features/tutors/api';
import { petService } from '@/features/pets/api';
import type { Pet, PetSex, PetSpecies } from '@/types';
import { SPECIES_LABEL } from '@/lib/constants';
import { BREEDS_BY_SPECIES } from './breeds';
import { COLORS_BY_SPECIES } from './colors';

interface PetFormProps {
  open: boolean;
  onClose: () => void;
  pet?: Pet | null;
  defaultTutorId?: string;
}

const empty = {
  tutor_id: '',
  name: '',
  species: 'dog' as PetSpecies,
  breed: '',
  sex: 'unknown' as PetSex,
  birth_date: '',
  weight_kg: '',
  color: '',
  microchip: '',
  neutered: false,
  allergies: '',
  observations: '',
  photo_url: '',
};

export function PetForm({ open, onClose, pet, defaultTutorId }: PetFormProps) {
  const qc = useQueryClient();
  const [form, setForm] = useState(empty);
  const [uploading, setUploading] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { data: tutors = [] } = useQuery({
    queryKey: ['tutors', 'all'],
    queryFn: () => tutorService.list(),
    enabled: open,
  });

  useEffect(() => {
    if (pet) {
      setForm({
        tutor_id: pet.tutor_id,
        name: pet.name,
        species: pet.species,
        breed: pet.breed ?? '',
        sex: (pet.sex as PetSex) ?? 'unknown',
        birth_date: pet.birth_date ?? '',
        weight_kg: pet.weight_kg ? String(pet.weight_kg) : '',
        color: pet.color ?? '',
        microchip: pet.microchip ?? '',
        neutered: !!pet.neutered,
        allergies: pet.allergies ?? '',
        observations: pet.observations ?? '',
        photo_url: pet.photo_url ?? '',
      });
    } else {
      setForm({ ...empty, tutor_id: defaultTutorId ?? '' });
    }
  }, [pet, open, defaultTutorId]);

  const uploadFile = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error('Selecione uma imagem.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Imagem muito grande (máx 5MB).');
      return;
    }
    setUploading(true);
    try {
      const url = await petService.uploadPhoto(file);
      setForm((f) => ({ ...f, photo_url: url }));
      toast.success('Foto carregada.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Erro desconhecido';
      let friendly = message;
      if (/not found/i.test(message)) {
        friendly = 'Bucket "pet-photos" não existe. Crie no Supabase → Storage.';
      } else if (/row-level security|policy|permission|denied|403/i.test(message)) {
        friendly = 'Sem permissão. Rode supabase/storage.sql no SQL editor.';
      } else if (/size/i.test(message)) {
        friendly = 'Arquivo excede o limite do bucket.';
      }
      toast.error(`Falha no upload: ${friendly}`, { duration: 6000 });
      // eslint-disable-next-line no-console
      console.error('[upload] erro completo:', err);
    } finally {
      setUploading(false);
    }
  };

  const onPhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) await uploadFile(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const onCameraCapture = async (file: File) => {
    setCameraOpen(false);
    await uploadFile(file);
  };

  const saveMut = useMutation({
    mutationFn: async () => {
      const payload = {
        tutor_id: form.tutor_id,
        name: form.name,
        species: form.species,
        breed: form.breed || null,
        sex: form.sex,
        birth_date: form.birth_date || null,
        weight_kg: form.weight_kg ? Number(form.weight_kg) : null,
        color: form.color || null,
        microchip: form.microchip || null,
        neutered: form.neutered,
        allergies: form.allergies || null,
        observations: form.observations || null,
        photo_url: form.photo_url || null,
      };
      if (pet) return petService.update(pet.id, payload);
      return petService.create(payload);
    },
    onSuccess: () => {
      const name = form.name.trim() || 'Pet';
      toast.success(pet ? `${name} atualizado.` : `${name} entrou na família 🐾`);
      qc.invalidateQueries({ queryKey: ['pets'] });
      onClose();
    },
    onError: () => toast.error('Não consegui salvar. Confira os campos.'),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.tutor_id) {
      toast.error('Nome e tutor são obrigatórios.');
      return;
    }
    saveMut.mutate();
  };

  const breedOptions = BREEDS_BY_SPECIES[form.species] ?? [];
  const breedListId = `breeds-${form.species}`;
  const colorOptions = COLORS_BY_SPECIES[form.species] ?? [];
  const colorListId = `colors-${form.species}`;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={pet ? 'Editar pet' : 'Novo pet'}
      description="Preencha os dados básicos. Você poderá editar depois."
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={onSubmit} loading={saveMut.isPending}>Salvar</Button>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-5">
        {/* Foto */}
        <div className="flex items-center gap-4">
          <div className="relative h-24 w-24 rounded-2xl overflow-hidden bg-cream-100 flex-shrink-0 border border-cream-200">
            {form.photo_url ? (
              <>
                <img
                  src={form.photo_url}
                  alt="Pré-visualização"
                  className="h-full w-full object-cover"
                />
                <button
                  type="button"
                  onClick={() => setForm({ ...form, photo_url: '' })}
                  className="absolute top-1 right-1 h-6 w-6 rounded-full bg-ink-700/80 text-white flex items-center justify-center hover:bg-ink-700 transition-colors"
                  aria-label="Remover foto"
                >
                  <X size={12} />
                </button>
              </>
            ) : (
              <div className="h-full w-full flex items-center justify-center text-ink-300">
                <Camera size={28} strokeWidth={1.5} />
              </div>
            )}
          </div>
          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={onPhotoChange}
            />
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                loading={uploading}
                leftIcon={<Camera size={14} />}
                onClick={() => setCameraOpen(true)}
              >
                Tirar foto
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={uploading}
                leftIcon={<ImagePlus size={14} />}
                onClick={() => fileInputRef.current?.click()}
              >
                Galeria
              </Button>
            </div>
            <p className="text-xs text-ink-400 mt-1.5">JPG, PNG ou WebP até 5MB.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Select
            label="Tutor *"
            value={form.tutor_id}
            onChange={(e) => setForm({ ...form, tutor_id: e.target.value })}
            options={tutors.map((t) => ({ value: t.id, label: t.full_name }))}
            placeholder="Selecione o tutor"
            required
          />
          <Input
            label="Nome *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            required
          />
          <Select
            label="Espécie *"
            value={form.species}
            onChange={(e) => setForm({ ...form, species: e.target.value as PetSpecies, breed: '' })}
            options={Object.entries(SPECIES_LABEL).map(([value, label]) => ({ value, label }))}
          />
          <div className="w-full">
            <label className="block text-sm font-medium text-ink-600 mb-1.5">Raça</label>
            <input
              type="text"
              list={breedListId}
              value={form.breed}
              onChange={(e) => setForm({ ...form, breed: e.target.value })}
              placeholder={breedOptions.length ? 'Comece a digitar…' : 'Digite a raça'}
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-cream-300 text-sm text-ink-700 placeholder:text-ink-300 focus:border-brand-500 focus:shadow-ring outline-none transition-colors"
            />
            {breedOptions.length > 0 && (
              <datalist id={breedListId}>
                {breedOptions.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            )}
          </div>
          <Select
            label="Sexo"
            value={form.sex}
            onChange={(e) => setForm({ ...form, sex: e.target.value as PetSex })}
            options={[
              { value: 'male', label: 'Macho' },
              { value: 'female', label: 'Fêmea' },
              { value: 'unknown', label: 'Não informado' },
            ]}
          />
          <Input
            label="Data de nascimento"
            type="date"
            value={form.birth_date}
            onChange={(e) => setForm({ ...form, birth_date: e.target.value })}
          />
          <Input
            label="Peso (kg)"
            type="number"
            step="0.1"
            value={form.weight_kg}
            onChange={(e) => setForm({ ...form, weight_kg: e.target.value })}
          />
          <div className="w-full">
            <label className="block text-sm font-medium text-ink-600 mb-1.5">Cor / pelagem</label>
            <input
              type="text"
              list={colorListId}
              value={form.color}
              onChange={(e) => setForm({ ...form, color: e.target.value })}
              placeholder={colorOptions.length ? 'Comece a digitar…' : 'Descreva a pelagem'}
              className="w-full h-11 px-3.5 rounded-xl bg-white border border-cream-300 text-sm text-ink-700 placeholder:text-ink-300 focus:border-brand-500 focus:shadow-ring outline-none transition-colors"
            />
            {colorOptions.length > 0 && (
              <datalist id={colorListId}>
                {colorOptions.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            )}
          </div>
          <Input
            label="Microchip"
            value={form.microchip}
            onChange={(e) => setForm({ ...form, microchip: e.target.value })}
          />
          <label className="flex items-center gap-2.5 mt-7">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-cream-300 text-brand-700"
              checked={form.neutered}
              onChange={(e) => setForm({ ...form, neutered: e.target.checked })}
            />
            <span className="text-sm text-ink-600">Castrado(a)</span>
          </label>
        </div>

        <Textarea
          label="Alergias"
          value={form.allergies}
          onChange={(e) => setForm({ ...form, allergies: e.target.value })}
          placeholder="Medicamentos, alimentos, ambiente..."
        />
        <Textarea
          label="Observações"
          value={form.observations}
          onChange={(e) => setForm({ ...form, observations: e.target.value })}
        />
      </form>

      <PhotoCaptureModal
        open={cameraOpen}
        onClose={() => setCameraOpen(false)}
        onCapture={onCameraCapture}
      />
    </Dialog>
  );
}
