import { useEffect, useState, type FormEvent } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Save, LogOut, Building2, User as UserIcon, MessageCircle } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card, CardHeader, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { useAuth } from '@/features/auth/AuthContext';
import { supabase } from '@/lib/supabase';
import type { ClinicSettings, UserRole } from '@/types';
import { useClinic } from './useClinic';
import { clinicService } from './clinicApi';
import { cn } from '@/lib/utils';

type Tab = 'clinic' | 'profile' | 'integrations';

export function SettingsPage() {
  const [tab, setTab] = useState<Tab>('clinic');

  return (
    <div>
      <PageHeader title="Configurações" description="Dados da clínica, perfil e integrações." />

      <div className="flex gap-1 mb-6 border-b border-cream-200 overflow-x-auto">
        {(
          [
            { key: 'clinic', label: 'Clínica', icon: Building2 },
            { key: 'profile', label: 'Meu perfil', icon: UserIcon },
            { key: 'integrations', label: 'Integrações', icon: MessageCircle },
          ] as { key: Tab; label: string; icon: typeof Building2 }[]
        ).map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              'inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap',
              tab === t.key
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-ink-400 hover:text-ink-700',
            )}
          >
            <t.icon size={14} /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'clinic' && <ClinicTab />}
      {tab === 'profile' && <ProfileTab />}
      {tab === 'integrations' && <IntegrationsTab />}
    </div>
  );
}

function ClinicTab() {
  const qc = useQueryClient();
  const { data: clinic } = useClinic();
  const [form, setForm] = useState<Partial<ClinicSettings>>({});

  useEffect(() => {
    if (clinic) setForm(clinic);
  }, [clinic]);

  const mut = useMutation({
    mutationFn: () => clinicService.update(form),
    onSuccess: () => {
      toast.success('Dados da clínica salvos.');
      qc.invalidateQueries({ queryKey: ['clinic-settings'] });
    },
    onError: () => toast.error('Erro ao salvar.'),
  });

  const set = <K extends keyof ClinicSettings>(k: K) =>
    (e: { target: { value: string } }) =>
      setForm((f) => ({ ...f, [k]: (e.target.value || null) as ClinicSettings[K] }));

  return (
    <Card>
      <CardHeader title="Dados da clínica" description="Aparecem nas receitas, recibos e impressões." />
      <CardBody>
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            mut.mutate();
          }}
          className="space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Nome fantasia *" value={form.name ?? ''} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            <Input label="Razão social" value={form.legal_name ?? ''} onChange={set('legal_name')} />
            <Input label="CNPJ" value={form.cnpj ?? ''} onChange={set('cnpj')} placeholder="00.000.000/0000-00" />
            <Input label="Registro do veterinário (CRMV)" value={form.vet_council ?? ''} onChange={set('vet_council')} placeholder="CRMV-PR 12345" />
            <Input label="Telefone" value={form.phone ?? ''} onChange={set('phone')} />
            <Input label="E-mail" type="email" value={form.email ?? ''} onChange={set('email')} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <Input label="Endereço" value={form.address ?? ''} onChange={set('address')} />
            </div>
            <Input label="Cidade" value={form.city ?? ''} onChange={set('city')} />
            <div className="grid grid-cols-2 gap-3">
              <Input label="UF" value={form.state ?? ''} onChange={set('state')} maxLength={2} />
              <Input label="CEP" value={form.zip ?? ''} onChange={set('zip')} />
            </div>
            <div className="sm:col-span-2">
              <Input label="URL do logo" value={form.logo_url ?? ''} onChange={set('logo_url')} placeholder="https://…" hint="Aparece no topo das impressões." />
            </div>
          </div>

          <Textarea label="Rodapé do recibo" value={form.receipt_footer ?? ''} onChange={set('receipt_footer')} placeholder="Agradecemos pela confiança! Volte sempre." />
          <Textarea label="Rodapé da receita" value={form.prescription_footer ?? ''} onChange={set('prescription_footer')} placeholder="Em caso de reações adversas, entre em contato." />

          <div className="flex justify-end pt-2">
            <Button type="submit" leftIcon={<Save size={16} />} loading={mut.isPending}>
              Salvar dados da clínica
            </Button>
          </div>
        </form>
      </CardBody>
    </Card>
  );
}

function ProfileTab() {
  const { profile, refreshProfile, signOut, session } = useAuth();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [role, setRole] = useState<UserRole>('staff');

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name);
      setPhone(profile.phone ?? '');
      setAvatarUrl(profile.avatar_url ?? '');
      setRole(profile.role);
    }
  }, [profile]);

  const mut = useMutation({
    mutationFn: async () => {
      if (!profile) return;
      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          phone: phone || null,
          avatar_url: avatarUrl || null,
          role,
        })
        .eq('id', profile.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success('Perfil atualizado.');
      refreshProfile();
    },
    onError: () => toast.error('Erro ao salvar.'),
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <Card className="lg:col-span-1">
        <CardHeader title="Perfil" description="Suas informações" />
        <CardBody className="text-center py-8">
          <Avatar src={avatarUrl} name={fullName} size="xl" className="mx-auto" />
          <h3 className="font-display text-lg mt-4">{fullName || 'Sem nome'}</h3>
          <p className="text-xs text-ink-400">{session?.user.email}</p>
          <div className="mt-3 flex justify-center">
            <Badge tone="brand" className="capitalize">
              {role}
            </Badge>
          </div>
        </CardBody>
      </Card>

      <div className="lg:col-span-2 space-y-4">
        <Card>
          <CardHeader title="Editar perfil" />
          <form
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              mut.mutate();
            }}
            className="px-6 pb-6 space-y-4"
          >
            <Input label="Nome completo" value={fullName} onChange={(e) => setFullName(e.target.value)} />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Telefone" value={phone} onChange={(e) => setPhone(e.target.value)} />
              <Select
                label="Função"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                options={[
                  { value: 'admin', label: 'Administrador' },
                  { value: 'vet', label: 'Veterinário(a)' },
                  { value: 'staff', label: 'Equipe' },
                  { value: 'reception', label: 'Recepção' },
                ]}
              />
            </div>
            <Input label="URL da foto" value={avatarUrl} onChange={(e) => setAvatarUrl(e.target.value)} placeholder="https://..." />
            <div className="flex justify-end gap-2 pt-2">
              <Button type="submit" leftIcon={<Save size={16} />} loading={mut.isPending}>
                Salvar
              </Button>
            </div>
          </form>
        </Card>

        <Card>
          <CardHeader title="Sessão" />
          <CardBody>
            <Button variant="outline" leftIcon={<LogOut size={16} />} onClick={signOut}>
              Encerrar sessão
            </Button>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

function IntegrationsTab() {
  const qc = useQueryClient();
  const { data: clinic } = useClinic();
  const [provider, setProvider] = useState<'zapi' | 'evolution' | 'none'>('none');
  const [endpoint, setEndpoint] = useState('');
  const [token, setToken] = useState('');

  useEffect(() => {
    if (clinic) {
      setProvider((clinic.whatsapp_provider as 'zapi' | 'evolution' | 'none' | null) ?? 'none');
      setEndpoint(clinic.whatsapp_endpoint ?? '');
      setToken(clinic.whatsapp_token ?? '');
    }
  }, [clinic]);

  const mut = useMutation({
    mutationFn: () =>
      clinicService.update({
        whatsapp_provider: provider,
        // Se escolher "Sem integração", apaga endpoint e token (não deixa lixo no banco)
        whatsapp_endpoint: provider === 'none' ? null : endpoint || null,
        whatsapp_token: provider === 'none' ? null : token || null,
      }),
    onSuccess: () => {
      toast.success(provider === 'none' ? 'Integração desativada.' : 'Integração salva.');
      qc.invalidateQueries({ queryKey: ['clinic-settings'] });
      // Limpa estado local se desativou
      if (provider === 'none') {
        setEndpoint('');
        setToken('');
      }
    },
    onError: () => toast.error('Erro ao salvar.'),
  });

  return (
    <Card>
      <CardHeader
        title="WhatsApp"
        description="Configure um provedor para enviar lembretes automáticos de vacinas, retornos e aniversários."
      />
      <CardBody className="space-y-4">
        <Select
          label="Provedor"
          value={provider}
          onChange={(e) => setProvider(e.target.value as 'zapi' | 'evolution' | 'none')}
          options={[
            { value: 'none', label: 'Sem integração' },
            { value: 'zapi', label: 'Z-API' },
            { value: 'evolution', label: 'Evolution API' },
          ]}
        />
        {provider !== 'none' && (
          <>
            <Input
              label="Endpoint"
              value={endpoint}
              onChange={(e) => setEndpoint(e.target.value)}
              placeholder={
                provider === 'zapi'
                  ? 'https://api.z-api.io/instances/INSTANCE/token/TOKEN/send-text'
                  : 'https://sua-evolution.com/message/sendText/INSTANCE'
              }
            />
            <Input
              label="Token / Chave de API"
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
            <div className="text-xs text-ink-400 bg-cream-100 rounded-xl p-3 leading-relaxed">
              <strong>Importante:</strong> o disparo das mensagens precisa ser feito server-side (Edge Function
              no Supabase ou backend próprio) por causa de CORS e segurança do token. Aqui você só guarda as
              credenciais.
            </div>
          </>
        )}
        <div className="flex justify-end">
          <Button leftIcon={<Save size={16} />} loading={mut.isPending} onClick={() => mut.mutate()}>
            Salvar integração
          </Button>
        </div>
      </CardBody>
    </Card>
  );
}
