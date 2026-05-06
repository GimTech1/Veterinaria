import { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { ArrowLeft, Printer } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useClinic } from '@/features/settings/useClinic';
import { financeService } from './api';
import {
  INVOICE_STATUS_LABEL,
  INVOICE_STATUS_TONE,
  PAYMENT_METHOD_LABEL,
} from '@/lib/constants';
import { formatCurrency, formatPhone } from '@/lib/utils';
import {
  PrintHeader,
  PrintFooter,
  PrintCSS,
} from '@/features/medical-records/PrintMedicalRecordPage';

export function PrintInvoicePage() {
  const { id = '' } = useParams();
  const { data: clinic } = useClinic();

  const { data: invoice, isLoading } = useQuery({
    queryKey: ['invoice', 'print', id],
    queryFn: () => financeService.get(id),
  });

  useEffect(() => {
    if (invoice && clinic) {
      const t = setTimeout(() => window.print(), 350);
      return () => clearTimeout(t);
    }
  }, [invoice, clinic]);

  if (isLoading || !invoice) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-8 w-8 rounded-full border-2 border-brand-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  const subtotal = invoice.items.reduce((s, it) => s + Number(it.unit_price) * Number(it.quantity), 0);
  const customerName = invoice.tutor?.full_name ?? invoice.walk_in_customer ?? 'Cliente avulso';

  return (
    <div className="min-h-screen bg-cream-100 py-6 print:bg-white print:py-0">
      <div className="max-w-3xl mx-auto px-4 mb-4 flex items-center justify-between print:hidden">
        <Link
          to="/financeiro"
          className="inline-flex items-center gap-1.5 text-sm text-ink-500 hover:text-ink-700"
        >
          <ArrowLeft size={14} /> Voltar
        </Link>
        <Button leftIcon={<Printer size={16} />} onClick={() => window.print()}>
          Imprimir
        </Button>
      </div>

      <article className="max-w-3xl mx-auto bg-white shadow-soft print:shadow-none p-8 sm:p-12 print:p-10">
        <PrintHeader
          clinic={clinic}
          title={invoice.status === 'paga' ? 'Recibo' : 'Fatura'}
        />

        <div className="flex items-start justify-between gap-6 mb-6">
          <div>
            <p className="text-[10px] uppercase tracking-widest text-ink-500 font-medium">
              Cliente
            </p>
            <p className="font-medium text-ink-700 mt-1">{customerName}</p>
            {invoice.tutor?.phone && (
              <p className="text-xs text-ink-500">{formatPhone(invoice.tutor.phone)}</p>
            )}
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-widest text-ink-500 font-medium">
              Documento
            </p>
            <p className="font-medium text-ink-700 mt-1 tabular-nums">
              #{invoice.id.slice(0, 8).toUpperCase()}
            </p>
            <p className="text-xs text-ink-500">
              Emitido em {format(new Date(invoice.issued_at), 'dd/MM/yyyy')}
            </p>
            <div className="mt-2">
              <Badge tone={INVOICE_STATUS_TONE[invoice.status]} dot>
                {INVOICE_STATUS_LABEL[invoice.status]}
              </Badge>
            </div>
          </div>
        </div>

        <table className="w-full text-sm border-t border-ink-200">
          <thead>
            <tr className="border-b border-ink-200">
              <th className="text-left py-2 font-medium text-ink-500">Descrição</th>
              <th className="text-right py-2 px-3 font-medium text-ink-500">Qtd</th>
              <th className="text-right py-2 px-3 font-medium text-ink-500">Unit.</th>
              <th className="text-right py-2 font-medium text-ink-500">Total</th>
            </tr>
          </thead>
          <tbody>
            {invoice.items.map((it) => (
              <tr key={it.id} className="border-b border-ink-100">
                <td className="py-2 pr-3">{it.description}</td>
                <td className="py-2 px-3 text-right tabular-nums">{Number(it.quantity)}</td>
                <td className="py-2 px-3 text-right tabular-nums">
                  {formatCurrency(Number(it.unit_price))}
                </td>
                <td className="py-2 text-right tabular-nums">{formatCurrency(Number(it.total))}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="flex justify-end mt-4">
          <div className="w-full max-w-xs space-y-1.5 text-sm">
            <Row label="Subtotal" value={formatCurrency(subtotal)} />
            {Number(invoice.discount) > 0 && (
              <Row label="Desconto" value={`- ${formatCurrency(Number(invoice.discount))}`} />
            )}
            <div className="flex items-center justify-between border-t border-ink-200 pt-2 mt-2">
              <span className="font-display text-base">Total</span>
              <span className="font-display text-xl tabular-nums">
                {formatCurrency(Number(invoice.total))}
              </span>
            </div>
            {invoice.payment_method && (
              <Row
                label="Forma de pagamento"
                value={PAYMENT_METHOD_LABEL[invoice.payment_method]}
              />
            )}
            {invoice.paid_at && (
              <Row label="Pago em" value={format(new Date(invoice.paid_at), 'dd/MM/yyyy HH:mm')} />
            )}
          </div>
        </div>

        {invoice.notes && (
          <p className="mt-6 text-xs text-ink-500 italic leading-relaxed">{invoice.notes}</p>
        )}

        <PrintFooter clinic={clinic} type="receipt" />
      </article>

      <PrintCSS />
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-ink-500">
      <span>{label}</span>
      <span className="tabular-nums text-ink-700">{value}</span>
    </div>
  );
}
