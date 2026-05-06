import { useMemo, useState, type ReactNode } from 'react';
import { ChevronLeft, ChevronRight, ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Column<T> {
  key: string;
  header: ReactNode;
  cell: (row: T) => ReactNode;
  className?: string;
  align?: 'left' | 'right' | 'center';
  hideOnMobile?: boolean;
  /** Função pra extrair o valor usado na ordenação. Se omitido, coluna não é ordenável. */
  sortValue?: (row: T) => string | number | Date | null | undefined;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  rowKey: (row: T) => string;
  onRowClick?: (row: T) => void;
  emptyState?: ReactNode;
  loading?: boolean;
  pageSize?: number;
  defaultSort?: { key: string; direction: 'asc' | 'desc' };
}

export function DataTable<T>({
  columns,
  data,
  rowKey,
  onRowClick,
  emptyState,
  loading,
  pageSize = 25,
  defaultSort,
}: DataTableProps<T>) {
  const [sort, setSort] = useState<{ key: string; direction: 'asc' | 'desc' } | null>(
    defaultSort ?? null,
  );
  const [page, setPage] = useState(0);

  const sorted = useMemo(() => {
    if (!sort) return data;
    const col = columns.find((c) => c.key === sort.key);
    if (!col?.sortValue) return data;
    return [...data].sort((a, b) => {
      const av = col.sortValue!(a);
      const bv = col.sortValue!(b);
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      const cmp =
        av instanceof Date && bv instanceof Date
          ? av.getTime() - bv.getTime()
          : typeof av === 'number' && typeof bv === 'number'
            ? av - bv
            : String(av).localeCompare(String(bv), 'pt-BR');
      return sort.direction === 'asc' ? cmp : -cmp;
    });
  }, [data, sort, columns]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const pageData = useMemo(
    () => sorted.slice(safePage * pageSize, (safePage + 1) * pageSize),
    [sorted, safePage, pageSize],
  );

  if (loading) {
    return (
      <div className="surface shadow-soft overflow-hidden">
        <div className="divide-y divide-cream-200">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="px-5 py-4 flex items-center gap-3">
              <div className="skeleton h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-3 w-1/3 rounded" />
                <div className="skeleton h-3 w-1/4 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!data.length && emptyState) {
    return <div className="surface shadow-soft">{emptyState}</div>;
  }

  const toggleSort = (col: Column<T>) => {
    if (!col.sortValue) return;
    setSort((curr) => {
      if (curr?.key !== col.key) return { key: col.key, direction: 'asc' };
      if (curr.direction === 'asc') return { key: col.key, direction: 'desc' };
      return null; // terceiro clique limpa
    });
    setPage(0);
  };

  return (
    <div className="surface shadow-soft overflow-hidden">
      {/* Desktop */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-cream-200 bg-cream-100/40">
              {columns.map((col) => {
                const sortable = !!col.sortValue;
                const isSorted = sort?.key === col.key;
                return (
                  <th
                    key={col.key}
                    className={cn(
                      'px-5 py-3.5 text-xs font-medium uppercase tracking-wider text-ink-400',
                      col.align === 'right' && 'text-right',
                      col.align === 'center' && 'text-center',
                      !col.align && 'text-left',
                      sortable && 'cursor-pointer select-none hover:text-ink-600',
                    )}
                    onClick={sortable ? () => toggleSort(col) : undefined}
                  >
                    <span className="inline-flex items-center gap-1">
                      {col.header}
                      {sortable && (
                        <span className="inline-flex flex-col leading-none -my-1">
                          <ChevronUp
                            size={10}
                            className={cn(
                              isSorted && sort?.direction === 'asc'
                                ? 'text-brand-700'
                                : 'text-ink-200',
                            )}
                          />
                          <ChevronDown
                            size={10}
                            className={cn(
                              isSorted && sort?.direction === 'desc'
                                ? 'text-brand-700'
                                : 'text-ink-200',
                            )}
                          />
                        </span>
                      )}
                    </span>
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody className="divide-y divide-cream-200">
            {pageData.map((row) => (
              <tr
                key={rowKey(row)}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={cn(
                  'transition-colors',
                  onRowClick && 'cursor-pointer hover:bg-cream-100/60',
                )}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={cn(
                      'px-5 py-4 text-sm text-ink-600',
                      col.align === 'right' && 'text-right',
                      col.align === 'center' && 'text-center',
                      col.className,
                    )}
                  >
                    {col.cell(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile */}
      <div className="md:hidden divide-y divide-cream-200">
        {pageData.map((row) => (
          <div
            key={rowKey(row)}
            onClick={onRowClick ? () => onRowClick(row) : undefined}
            className={cn('p-4 space-y-2.5', onRowClick && 'cursor-pointer active:bg-cream-100/60')}
          >
            {columns
              .filter((c) => !c.hideOnMobile)
              .map((col, idx) => (
                <div key={col.key} className={cn(idx === 0 ? '' : 'flex justify-between gap-3')}>
                  {idx === 0 ? (
                    <div className="text-sm">{col.cell(row)}</div>
                  ) : (
                    <>
                      <span className="text-xs uppercase tracking-wider text-ink-400">
                        {col.header}
                      </span>
                      <span className="text-sm text-ink-600 text-right">{col.cell(row)}</span>
                    </>
                  )}
                </div>
              ))}
          </div>
        ))}
      </div>

      {/* Pagination */}
      {sorted.length > pageSize && (
        <div className="flex items-center justify-between px-5 py-3 border-t border-cream-200 text-sm">
          <p className="text-ink-400 tabular-nums">
            {safePage * pageSize + 1}–{Math.min((safePage + 1) * pageSize, sorted.length)} de{' '}
            {sorted.length}
          </p>
          <div className="flex items-center gap-1">
            <button
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              disabled={safePage === 0}
              className="h-8 w-8 rounded-lg border border-cream-300 text-ink-500 hover:bg-cream-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
              aria-label="Página anterior"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="px-3 tabular-nums text-ink-500">
              {safePage + 1} / {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              disabled={safePage >= totalPages - 1}
              className="h-8 w-8 rounded-lg border border-cream-300 text-ink-500 hover:bg-cream-100 disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
              aria-label="Próxima página"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
