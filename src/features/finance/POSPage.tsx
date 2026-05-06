import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Search, Plus, Minus, Trash2, ShoppingBag, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { PageHeader } from '@/components/ui/PageHeader';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { productService } from '@/features/inventory/api';
import { serviceCatalogService } from '@/features/service-catalog/api';
import { tutorService } from '@/features/tutors/api';
import { petService } from '@/features/pets/api';
import { financeService } from '@/features/finance/api';
import { PAYMENT_METHOD_LABEL, INVOICE_STATUS_LABEL, PRODUCT_CATEGORY_LABEL, SERVICE_CATEGORY_LABEL } from '@/lib/constants';
import type { InvoiceChannel, PaymentMethod } from '@/types';
import { formatCurrency, cn } from '@/lib/utils';

interface CartItem {
  kind: 'product' | 'service';
  id: string;
  description: string;
  unit_price: number;
  quantity: number;
  product_id?: string;
  service_id?: string;
}

export function POSPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [search, setSearch] = useState('');
  const [tab, setTab] = useState<'product' | 'service'>('product');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [tutorId, setTutorId] = useState('');
  const [petId, setPetId] = useState('');
  const [walkIn, setWalkIn] = useState('');
  const [channel, setChannel] = useState<InvoiceChannel>('petshop');
  const [method, setMethod] = useState<PaymentMethod>('pix');
  const [discount, setDiscount] = useState('0');
  const [payNow, setPayNow] = useState(true);

  const { data: products = [] } = useQuery({ queryKey: ['products', { search }], queryFn: () => productService.list(search) });
  const { data: services = [] } = useQuery({ queryKey: ['services'], queryFn: serviceCatalogService.list });
  const { data: tutors = [] } = useQuery({ queryKey: ['tutors', 'all'], queryFn: () => tutorService.list() });
  const { data: tutorPets = [] } = useQuery({
    queryKey: ['pets', 'by-tutor', tutorId],
    queryFn: () => petService.listByTutor(tutorId),
    enabled: !!tutorId,
  });

  const filteredServices = services.filter((s) => s.name.toLowerCase().includes(search.toLowerCase()));

  const addProduct = (p: typeof products[number]) => {
    setCart((c) => {
      const found = c.find((i) => i.kind === 'product' && i.product_id === p.id);
      if (found) return c.map((i) => (i === found ? { ...i, quantity: i.quantity + 1 } : i));
      return [
        ...c,
        {
          kind: 'product',
          id: `p-${p.id}-${Date.now()}`,
          description: p.name,
          unit_price: Number(p.sale_price),
          quantity: 1,
          product_id: p.id,
        },
      ];
    });
  };

  const addService = (s: typeof services[number]) => {
    setCart((c) => [
      ...c,
      {
        kind: 'service',
        id: `s-${s.id}-${Date.now()}`,
        description: s.name,
        unit_price: Number(s.price),
        quantity: 1,
        service_id: s.id,
      },
    ]);
  };

  const updateQty = (id: string, delta: number) => {
    setCart((c) =>
      c
        .map((i) => (i.id === id ? { ...i, quantity: Math.max(0, i.quantity + delta) } : i))
        .filter((i) => i.quantity > 0),
    );
  };

  const remove = (id: string) => setCart((c) => c.filter((i) => i.id !== id));

  const subtotal = useMemo(() => cart.reduce((s, i) => s + i.unit_price * i.quantity, 0), [cart]);
  const total = Math.max(0, subtotal - (Number(discount) || 0));

  const mut = useMutation({
    mutationFn: async () => {
      const invoice = await financeService.createWithItems({
        invoice: {
          tutor_id: tutorId || null,
          pet_id: tutorId && petId ? petId : null,
          appointment_id: null,
          walk_in_customer: tutorId ? null : walkIn || 'Cliente avulso',
          channel,
          due_at: null,
          paid_at: payNow ? new Date().toISOString() : null,
          payment_method: payNow ? method : null,
          status: payNow ? 'paga' : 'aberta',
          discount: Number(discount) || 0,
          notes: null,
        },
        items: cart.map((i) => ({
          product_id: i.product_id ?? null,
          service_id: i.service_id ?? null,
          description: i.description,
          quantity: i.quantity,
          unit_price: i.unit_price,
        })),
      });
      return invoice;
    },
    onSuccess: () => {
      toast.success('Venda finalizada com sucesso!');
      qc.invalidateQueries({ queryKey: ['invoices'] });
      qc.invalidateQueries({ queryKey: ['products'] });
      qc.invalidateQueries({ queryKey: ['finance'] });
      navigate('/financeiro');
    },
    onError: () => toast.error('Erro ao finalizar a venda.'),
  });

  const submit = () => {
    if (cart.length === 0) return toast.error('Adicione itens ao carrinho.');
    if (!tutorId && !walkIn.trim()) return toast.error('Informe um tutor ou nome de cliente avulso.');
    mut.mutate();
  };

  return (
    <div>
      <Link to="/financeiro" className="inline-flex items-center gap-1.5 text-sm text-ink-400 hover:text-ink-700 mb-3">
        <ArrowLeft size={14} /> Voltar para Financeiro
      </Link>

      <PageHeader
        title="Nova venda"
        description="Ponto de venda — produtos, serviços e pacotes."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 space-y-4">
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <button
                onClick={() => setTab('product')}
                className={cn(
                  'px-3 h-9 rounded-lg text-sm font-medium transition-colors',
                  tab === 'product' ? 'bg-brand-700 text-ivory-50' : 'bg-ivory-100 text-ink-500 hover:bg-ivory-200',
                )}
              >
                Produtos
              </button>
              <button
                onClick={() => setTab('service')}
                className={cn(
                  'px-3 h-9 rounded-lg text-sm font-medium transition-colors',
                  tab === 'service' ? 'bg-brand-700 text-ivory-50' : 'bg-ivory-100 text-ink-500 hover:bg-ivory-200',
                )}
              >
                Serviços
              </button>
            </div>
            <Input
              placeholder={tab === 'product' ? 'Buscar produto…' : 'Buscar serviço…'}
              leftIcon={<Search size={16} />}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </Card>

          <Card>
            <ul className="divide-y divide-ivory-200 max-h-[60vh] overflow-y-auto">
              {tab === 'product'
                ? products.map((p) => (
                    <li key={p.id} className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-ivory-100/40">
                      <div className="min-w-0">
                        <p className="font-medium text-ink-700 truncate">{p.name}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <Badge tone="neutral">{PRODUCT_CATEGORY_LABEL[p.category]}</Badge>
                          <span className="text-xs text-ink-400">
                            {p.stock_qty} {p.unit} em estoque
                          </span>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="font-display text-lg text-brand-700 tabular-nums">{formatCurrency(p.sale_price)}</p>
                        <button
                          onClick={() => addProduct(p)}
                          className="text-xs px-3 py-1 rounded-lg bg-brand-700 text-ivory-50 hover:bg-brand-800 mt-1"
                        >
                          + Adicionar
                        </button>
                      </div>
                    </li>
                  ))
                : filteredServices.map((s) => (
                    <li key={s.id} className="px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-ivory-100/40">
                      <div>
                        <p className="font-medium text-ink-700">{s.name}</p>
                        <Badge tone="gold">{SERVICE_CATEGORY_LABEL[s.category]}</Badge>
                      </div>
                      <div className="text-right">
                        <p className="font-display text-lg text-brand-700 tabular-nums">{formatCurrency(s.price)}</p>
                        <button
                          onClick={() => addService(s)}
                          className="text-xs px-3 py-1 rounded-lg bg-brand-700 text-ivory-50 hover:bg-brand-800 mt-1"
                        >
                          + Adicionar
                        </button>
                      </div>
                    </li>
                  ))}
            </ul>
          </Card>
        </div>

        <div className="space-y-4">
          <Card className="p-5">
            <h3 className="font-display text-lg mb-3">Cliente</h3>
            <div className="space-y-3">
              <Select
                label="Tutor cadastrado"
                value={tutorId}
                onChange={(e) => {
                  setTutorId(e.target.value);
                  setPetId('');
                }}
                options={[{ value: '', label: 'Cliente avulso' }, ...tutors.map((t) => ({ value: t.id, label: t.full_name }))]}
                placeholder="Cliente avulso"
              />
              {tutorId && tutorPets.length > 0 && (
                <Select
                  label="Pet (vincula a venda ao histórico)"
                  value={petId}
                  onChange={(e) => setPetId(e.target.value)}
                  options={[
                    { value: '', label: 'Sem pet específico' },
                    ...tutorPets.map((p) => ({ value: p.id, label: p.name })),
                  ]}
                  placeholder="Sem pet específico"
                />
              )}
              {!tutorId && (
                <Input
                  label="Nome do cliente"
                  value={walkIn}
                  onChange={(e) => setWalkIn(e.target.value)}
                  placeholder="Ex: João Silva"
                />
              )}
              <Select
                label="Canal"
                value={channel}
                onChange={(e) => setChannel(e.target.value as InvoiceChannel)}
                options={[
                  { value: 'petshop', label: 'Pet Shop' },
                  { value: 'clinica', label: 'Clínica' },
                  { value: 'online', label: 'Online' },
                ]}
              />
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="font-display text-lg mb-3 flex items-center justify-between">
              Carrinho
              <span className="text-xs font-normal text-ink-400">{cart.length} ite{cart.length === 1 ? 'm' : 'ns'}</span>
            </h3>
            {cart.length === 0 ? (
              <EmptyState
                illustration={<ShoppingBag size={32} />}
                title="Carrinho vazio"
                description="Adicione produtos ou serviços ao lado."
              />
            ) : (
              <ul className="space-y-2 mb-4">
                {cart.map((i) => (
                  <li key={i.id} className="flex items-center gap-2 py-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-ink-700 truncate">{i.description}</p>
                      <p className="text-xs text-ink-400">{formatCurrency(i.unit_price)} cada</p>
                    </div>
                    <div className="flex items-center gap-1 bg-ivory-100 rounded-lg px-1">
                      <button onClick={() => updateQty(i.id, -1)} className="p-1.5 hover:bg-ivory-200 rounded">
                        <Minus size={12} />
                      </button>
                      <span className="text-sm font-medium min-w-[1.5rem] text-center">{i.quantity}</span>
                      <button onClick={() => updateQty(i.id, +1)} className="p-1.5 hover:bg-ivory-200 rounded">
                        <Plus size={12} />
                      </button>
                    </div>
                    <button onClick={() => remove(i.id)} className="text-ink-300 hover:text-red-500 p-1">
                      <Trash2 size={14} />
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="border-t border-ivory-200 pt-4 space-y-3 text-sm">
              <Row label="Subtotal" value={formatCurrency(subtotal)} />
              <Input
                label="Desconto (R$)"
                type="number"
                step="0.01"
                value={discount}
                onChange={(e) => setDiscount(e.target.value)}
              />
              <div className="flex items-center justify-between font-display text-2xl border-t border-cream-200 pt-3">
                <span className="text-ink-500 text-sm font-sans">Total</span>
                <span className="text-brand-700 tabular-nums">{formatCurrency(total)}</span>
              </div>
              <label className="flex items-center gap-2 mt-2">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-ivory-300 text-brand-700"
                  checked={payNow}
                  onChange={(e) => setPayNow(e.target.checked)}
                />
                <span className="text-sm text-ink-600">Receber agora</span>
              </label>
              {payNow && (
                <Select
                  label="Forma de pagamento"
                  value={method}
                  onChange={(e) => setMethod(e.target.value as PaymentMethod)}
                  options={Object.entries(PAYMENT_METHOD_LABEL).map(([value, label]) => ({ value, label }))}
                />
              )}
              {!payNow && (
                <p className="text-xs text-ink-400">
                  Será criada uma fatura em <strong>{INVOICE_STATUS_LABEL.aberta}</strong>.
                </p>
              )}
            </div>

            <Button
              onClick={submit}
              loading={mut.isPending}
              size="lg"
              className="w-full mt-4"
              rightIcon={<ChevronRight size={16} />}
            >
              Finalizar venda
            </Button>
          </Card>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-sm">
      <span className="text-ink-400">{label}</span>
      <span className="text-ink-700 font-medium">{value}</span>
    </div>
  );
}
