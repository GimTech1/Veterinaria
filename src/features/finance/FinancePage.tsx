import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import { Plus, Receipt, ShoppingBag, CheckCircle2, Printer } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Select } from '@/components/ui/Select';
import { DataTable, type Column } from '@/components/ui/DataTable';
import { Dialog } from '@/components/ui/Dialog';
import { StatCard } from '@/components/ui/StatCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { FloatingActionButton } from '@/components/ui/FloatingActionButton';
import { financeService, type InvoiceWithItems } from '@/features/finance/api';
import {
  INVOICE_STATUS_LABEL,
  INVOICE_STATUS_TONE,
  PAYMENT_METHOD_LABEL,
} from '@/lib/constants';
import type { InvoiceStatus, PaymentMethod } from '@/types';
import { formatCurrency } from '@/lib/utils';

export function FinancePage() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<InvoiceStatus | ''>('');
  const [settling, setSettling] = useState<InvoiceWithItems | null>(null);

  const { data = [], isLoading } = useQuery({
    queryKey: ['invoices', { status: filter }],
    queryFn: () => financeService.list(filter || undefined),
  });

  const { data: revenue = 0 } = useQuery({
    queryKey: ['finance', 'revenue', 'month'],
    queryFn: financeService.revenueThisMonth,
  });

  const open = data.filter((i) => i.status === 'aberta');
  const overdue = data.filter((i) => i.status === 'vencida');
  const openTotal = open.reduce((s, i) => s + Number(i.total), 0);

  const columns: Column<InvoiceWithItems>[] = [
    {
      key: 'date',
      header: 'Emitida',
      sortValue: (i) => new Date(i.issued_at),
      cell: (i) => format(new Date(i.issued_at), 'dd/MM/yyyy'),
    },
    {
      key: 'customer',
      header: 'Cliente',
      sortValue: (i) => i.tutor?.full_name ?? i.walk_in_customer ?? '',
      cell: (i) => (
        <div>
          <p className="text-ink-700 font-medium">{i.tutor?.full_name ?? i.walk_in_customer ?? '—'}</p>
          <p className="text-xs text-ink-400 capitalize">{i.channel}</p>
        </div>
      ),
    },
    {
      key: 'items',
      header: 'Itens',
      sortValue: (i) => i.items.length,
      cell: (i) => `${i.items.length} ite${i.items.length === 1 ? 'm' : 'ns'}`,
      hideOnMobile: true,
    },
    {
      key: 'total',
      header: 'Total',
      sortValue: (i) => Number(i.total),
      cell: (i) => <strong className="tabular-nums">{formatCurrency(Number(i.total))}</strong>,
      align: 'right',
    },
    {
      key: 'status',
      header: 'Status',
      sortValue: (i) => i.status,
      cell: (i) => (
        <Badge tone={INVOICE_STATUS_TONE[i.status]} dot>
          {INVOICE_STATUS_LABEL[i.status]}
        </Badge>
      ),
      align: 'right',
    },
    {
      key: 'action',
      header: '',
      cell: (i) => (
        <div className="flex items-center justify-end gap-1.5">
          {i.status === 'aberta' && (
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                setSettling(i);
              }}
            >
              Receber
            </Button>
          )}
          <Link
            to={`/imprimir/fatura/${i.id}`}
            target="_blank"
            onClick={(e) => e.stopPropagation()}
            className="h-8 w-8 rounded-lg border border-cream-300 text-ink-400 hover:text-ink-700 hover:bg-cream-100 flex items-center justify-center transition-colors"
            aria-label="Imprimir"
          >
            <Printer size={14} />
          </Link>
        </div>
      ),
      align: 'right',
      hideOnMobile: true,
    },
  ];

  return (
    <div>
      <PageHeader
        title="Financeiro"
        description="Faturas, vendas e recebimentos."
        action={
          <Link
            to="/financeiro/nova-venda"
            className="inline-flex items-center gap-2 h-10 px-4 text-sm font-medium rounded-xl bg-brand-700 text-ivory-50 hover:bg-brand-800 shadow-soft transition-colors"
          >
            <ShoppingBag size={16} />
            Nova venda / PDV
          </Link>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <StatCard label="Receita do mês" value={formatCurrency(revenue)} accent="brand" hint="recebido" />
        <StatCard label="Em aberto" value={formatCurrency(openTotal)} accent="coral" hint={`${open.length} faturas`} />
        <StatCard label="Vencidas" value={overdue.length} accent="neutral" />
        <StatCard label="Total emitidas" value={data.length} accent="neutral" />
      </div>

      <div className="mb-4 max-w-xs">
        <Select
          value={filter}
          onChange={(e) => setFilter(e.target.value as InvoiceStatus | '')}
          options={[
            { value: '', label: 'Todos os status' },
            ...Object.entries(INVOICE_STATUS_LABEL).map(([value, label]) => ({ value, label })),
          ]}
        />
      </div>

      <DataTable
        loading={isLoading}
        columns={columns}
        data={data}
        rowKey={(i) => i.id}
        defaultSort={{ key: 'date', direction: 'desc' }}
        emptyState={
          <EmptyState
            illustration={<Receipt size={36} />}
            title="Caixa zerado"
            description="Sua primeira venda mora aqui — pode ser banho, ração ou consulta."
            action={
              <Link to="/financeiro/nova-venda">
                <Button leftIcon={<Plus size={16} />}>Abrir PDV</Button>
              </Link>
            }
          />
        }
      />

      <SettleDialog invoice={settling} onClose={() => setSettling(null)} />

      <FloatingActionButton
        icon={<ShoppingBag size={22} strokeWidth={2} />}
        label="Nova venda"
        onClick={() => navigate('/financeiro/nova-venda')}
      />
    </div>
  );
}

function SettleDialog({ invoice, onClose }: { invoice: InvoiceWithItems | null; onClose: () => void }) {
  const qc = useQueryClient();
  const [method, setMethod] = useState<PaymentMethod>('pix');

  const mut = useMutation({
    mutationFn: async () => {
      if (!invoice) return;
      await financeService.settle(invoice.id, method);
    },
    onSuccess: () => {
      toast.success('Recebimento confirmado.');
      qc.invalidateQueries({ queryKey: ['invoices'] });
      qc.invalidateQueries({ queryKey: ['finance'] });
      onClose();
    },
    onError: () => toast.error('Erro ao receber.'),
  });

  return (
    <Dialog
      open={!!invoice}
      onClose={onClose}
      title="Receber pagamento"
      description={invoice && `Total ${formatCurrency(Number(invoice.total))}`}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>Cancelar</Button>
          <Button leftIcon={<CheckCircle2 size={16} />} onClick={() => mut.mutate()} loading={mut.isPending}>
            Confirmar
          </Button>
        </>
      }
    >
      <Select
        label="Forma de pagamento"
        value={method}
        onChange={(e) => setMethod(e.target.value as PaymentMethod)}
        options={Object.entries(PAYMENT_METHOD_LABEL).map(([value, label]) => ({ value, label }))}
      />
    </Dialog>
  );
}
