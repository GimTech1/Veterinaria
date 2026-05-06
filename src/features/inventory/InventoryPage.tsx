import { useState, type FormEvent, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Plus, Search, Boxes, AlertTriangle, ArrowUp, ArrowDown } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { Dialog } from '@/components/ui/Dialog';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { EmptyState } from '@/components/ui/EmptyState';
import { productService } from '@/features/inventory/api';
import type { Product, ProductCategory, StockMovementType } from '@/types';
import { PRODUCT_CATEGORY_LABEL } from '@/lib/constants';
import { formatCurrency } from '@/lib/utils';

export function InventoryPage() {
  const [search, setSearch] = useState('');
  const [openProduct, setOpenProduct] = useState(false);
  const [openMove, setOpenMove] = useState<Product | null>(null);
  const [editing, setEditing] = useState<Product | null>(null);

  const { data = [], isLoading } = useQuery({
    queryKey: ['products', { search }],
    queryFn: () => productService.list(search),
  });

  const lowStock = data.filter((p) => p.stock_qty <= p.stock_min);

  const columns: Column<Product>[] = [
    {
      key: 'name',
      header: 'Produto',
      sortValue: (p) => p.name,
      cell: (p) => (
        <div>
          <p className="font-medium text-ink-700">{p.name}</p>
          <p className="text-xs text-ink-400">{p.sku ?? '—'}</p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Categoria',
      sortValue: (p) => PRODUCT_CATEGORY_LABEL[p.category],
      cell: (p) => <Badge tone="neutral">{PRODUCT_CATEGORY_LABEL[p.category]}</Badge>,
      hideOnMobile: true,
    },
    {
      key: 'stock',
      header: 'Estoque',
      sortValue: (p) => Number(p.stock_qty),
      cell: (p) => (
        <div className="flex items-center gap-1.5">
          <span className="font-medium tabular-nums">{p.stock_qty}</span>
          <span className="text-xs text-ink-400">{p.unit}</span>
          {p.stock_qty <= p.stock_min && <AlertTriangle size={14} className="text-sun-500" />}
        </div>
      ),
      align: 'right',
    },
    {
      key: 'price',
      header: 'Preço',
      sortValue: (p) => Number(p.sale_price),
      cell: (p) => <span className="tabular-nums">{formatCurrency(p.sale_price)}</span>,
      align: 'right',
    },
    {
      key: 'actions',
      header: '',
      cell: (p) => (
        <div className="flex justify-end gap-1">
          <button
            onClick={(e) => { e.stopPropagation(); setOpenMove(p); }}
            className="text-xs px-2.5 py-1.5 rounded-lg bg-ivory-100 hover:bg-ivory-200 text-ink-600"
          >
            Movimentar
          </button>
        </div>
      ),
      align: 'right',
      hideOnMobile: true,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Estoque"
        description="Produtos, medicamentos e itens da loja."
        action={
          <Button leftIcon={<Plus size={16} />} onClick={() => { setEditing(null); setOpenProduct(true); }}>
            Novo produto
          </Button>
        }
      />

      {lowStock.length > 0 && (
        <div className="mb-4 surface bg-amber-50/50 border-amber-200 p-4 flex items-start gap-3">
          <AlertTriangle size={18} className="text-amber-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-amber-900">
              {lowStock.length} produto{lowStock.length === 1 ? '' : 's'} com estoque abaixo do mínimo
            </p>
            <p className="text-xs text-amber-700 mt-0.5">
              {lowStock.slice(0, 4).map((p) => p.name).join(', ')}
              {lowStock.length > 4 && '…'}
            </p>
          </div>
        </div>
      )}

      <div className="mb-4 max-w-sm">
        <Input
          placeholder="Buscar produto ou SKU"
          leftIcon={<Search size={16} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <DataTable
        loading={isLoading}
        columns={columns}
        data={data}
        rowKey={(p) => p.id}
        onRowClick={(p) => { setEditing(p); setOpenProduct(true); }}
        emptyState={
          <EmptyState
            illustration={<Boxes size={36} />}
            title="Sem produtos cadastrados"
            description="Cadastrar o estoque agora evita correr atrás depois — vacinas, ração, acessórios."
            action={<Button leftIcon={<Plus size={16} />} onClick={() => setOpenProduct(true)}>Cadastrar primeiro produto</Button>}
          />
        }
      />

      <ProductForm open={openProduct} onClose={() => setOpenProduct(false)} product={editing} />
      <StockMovementForm open={!!openMove} onClose={() => setOpenMove(null)} product={openMove} />
    </div>
  );
}

function ProductForm({ open, onClose, product }: { open: boolean; onClose: () => void; product: Product | null }) {
  const qc = useQueryClient();
  const [form, setForm] = useState({
    name: '',
    sku: '',
    category: 'medicamento' as ProductCategory,
    unit: 'un',
    cost_price: '',
    sale_price: '',
    stock_qty: '0',
    stock_min: '0',
    expires_at: '',
  });

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name,
        sku: product.sku ?? '',
        category: product.category,
        unit: product.unit,
        cost_price: product.cost_price ? String(product.cost_price) : '',
        sale_price: String(product.sale_price),
        stock_qty: String(product.stock_qty),
        stock_min: String(product.stock_min),
        expires_at: product.expires_at ?? '',
      });
    } else {
      setForm({
        name: '',
        sku: '',
        category: 'medicamento',
        unit: 'un',
        cost_price: '',
        sale_price: '',
        stock_qty: '0',
        stock_min: '0',
        expires_at: '',
      });
    }
  }, [product, open]);

  const mut = useMutation({
    mutationFn: async () => {
      const payload = {
        name: form.name,
        sku: form.sku || null,
        category: form.category,
        unit: form.unit,
        cost_price: form.cost_price ? Number(form.cost_price) : null,
        sale_price: Number(form.sale_price) || 0,
        stock_qty: Number(form.stock_qty) || 0,
        stock_min: Number(form.stock_min) || 0,
        expires_at: form.expires_at || null,
      };
      if (product) return productService.update(product.id, payload);
      return productService.create(payload);
    },
    onSuccess: () => {
      toast.success(product ? 'Produto atualizado.' : 'Produto criado.');
      qc.invalidateQueries({ queryKey: ['products'] });
      onClose();
    },
    onError: () => toast.error('Erro ao salvar.'),
  });

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name) return toast.error('Informe o nome.');
    mut.mutate();
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={product ? 'Editar produto' : 'Novo produto'}
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={onSubmit} loading={mut.isPending}>Salvar</Button>
        </>
      }
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Nome *" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <Input label="SKU / Código" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
          <Select
            label="Categoria"
            value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value as ProductCategory })}
            options={Object.entries(PRODUCT_CATEGORY_LABEL).map(([value, label]) => ({ value, label }))}
          />
          <Input label="Unidade" value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="un, kg, ml..." />
          <Input label="Preço de custo" type="number" step="0.01" value={form.cost_price} onChange={(e) => setForm({ ...form, cost_price: e.target.value })} />
          <Input label="Preço de venda *" type="number" step="0.01" value={form.sale_price} onChange={(e) => setForm({ ...form, sale_price: e.target.value })} />
          <Input label="Estoque atual" type="number" step="0.01" value={form.stock_qty} onChange={(e) => setForm({ ...form, stock_qty: e.target.value })} disabled={!!product} hint={product ? 'Use Movimentar para alterar' : undefined} />
          <Input label="Estoque mínimo" type="number" step="0.01" value={form.stock_min} onChange={(e) => setForm({ ...form, stock_min: e.target.value })} />
          <Input label="Validade" type="date" value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} />
        </div>
      </form>
    </Dialog>
  );
}

function StockMovementForm({ open, onClose, product }: { open: boolean; onClose: () => void; product: Product | null }) {
  const qc = useQueryClient();
  const [type, setType] = useState<StockMovementType>('entrada');
  const [quantity, setQuantity] = useState('1');
  const [reason, setReason] = useState('');

  useEffect(() => {
    setType('entrada');
    setQuantity('1');
    setReason('');
  }, [open]);

  const mut = useMutation({
    mutationFn: () =>
      product
        ? productService.createMovement({
            product_id: product.id,
            movement_type: type,
            quantity: Number(quantity),
            reason: reason || undefined,
          })
        : Promise.resolve(),
    onSuccess: () => {
      toast.success('Movimento registrado.');
      qc.invalidateQueries({ queryKey: ['products'] });
      onClose();
    },
    onError: () => toast.error('Erro ao salvar.'),
  });

  if (!product) return null;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`Movimentar — ${product.name}`}
      description={`Estoque atual: ${product.stock_qty} ${product.unit}`}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button onClick={() => mut.mutate()} loading={mut.isPending}>Confirmar</Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          {(['entrada', 'saida', 'perda', 'ajuste'] as StockMovementType[]).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setType(t)}
              className={`p-3 rounded-xl border text-sm font-medium transition-colors ${
                type === t
                  ? 'bg-brand-700 text-ivory-50 border-brand-700'
                  : 'bg-white border-ivory-300 text-ink-600 hover:border-brand-300'
              }`}
            >
              {t === 'entrada' ? <ArrowUp size={14} className="inline mr-1" /> : t === 'saida' ? <ArrowDown size={14} className="inline mr-1" /> : null}
              <span className="capitalize">{t}</span>
            </button>
          ))}
        </div>
        <Input label="Quantidade" type="number" step="0.01" value={quantity} onChange={(e) => setQuantity(e.target.value)} />
        <Input label="Motivo / observação" value={reason} onChange={(e) => setReason(e.target.value)} />
      </div>
    </Dialog>
  );
}
