import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronsUpDown, Star } from 'lucide-react';
import { Badge } from './ui/Badge';
import { cn, formatRate } from '../lib/utils';
import type { CurrencyDetailsRow } from '../types';

type SortKey = 'bank' | 'buy' | 'sell' | 'spread';
type SortDir = 'asc' | 'desc';
interface SortState {
  key: SortKey;
  dir: SortDir;
}

interface BankRatesTableProps {
  rows: CurrencyDetailsRow[];
  bestBuy: number | null;
  bestSell: number | null;
}

const bankName = (row: CurrencyDetailsRow) => row.bank.nameUz || row.bank.name;

function sortValue(row: CurrencyDetailsRow, key: SortKey): number | string | null {
  switch (key) {
    case 'bank':
      return bankName(row);
    case 'buy':
      return row.buyRate;
    case 'sell':
      return row.sellRate;
    case 'spread':
      return row.spread;
  }
}

// Sensible first click per column: best buy = highest, best sell / spread = lowest.
const defaultDir: Record<SortKey, SortDir> = {
  bank: 'asc',
  buy: 'desc',
  sell: 'asc',
  spread: 'asc',
};

function spreadClass(spread: number | null): string {
  if (spread === null) return 'text-slate-500';
  if (spread <= 50) return 'text-emerald-700';
  if (spread <= 150) return 'text-amber-700';
  return 'text-rose-700';
}

function BestMark({ label }: { label: string }) {
  return (
    <span title={label} className="ml-1 inline-flex align-[-2px] text-emerald-700">
      <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
      <span className="sr-only">({label})</span>
    </span>
  );
}

interface SortHeaderProps {
  label: string;
  column: SortKey;
  sort: SortState | null;
  onSort: (key: SortKey) => void;
  align?: 'left' | 'right';
  className?: string;
}

function SortHeader({ label, column, sort, onSort, align = 'right', className }: SortHeaderProps) {
  const dir = sort?.key === column ? sort.dir : null;
  const active = dir !== null;
  const Icon = dir === null ? ChevronsUpDown : dir === 'asc' ? ArrowUp : ArrowDown;
  return (
    <th
      scope="col"
      aria-sort={dir === null ? 'none' : dir === 'asc' ? 'ascending' : 'descending'}
      className={cn(
        'py-2 font-semibold',
        align === 'right' ? 'text-right' : 'text-left',
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onSort(column)}
        className={cn(
          'inline-flex items-center gap-1 rounded-md px-1 py-1 text-[11px] uppercase tracking-wider transition-colors hover:text-slate-900',
          active ? 'text-slate-900' : 'text-slate-600',
          align === 'right' && 'flex-row-reverse',
        )}
      >
        {label}
        <Icon className={cn('h-3.5 w-3.5', !active && 'opacity-60')} aria-hidden="true" />
      </button>
    </th>
  );
}

export function BankRatesTable({ rows, bestBuy, bestSell }: BankRatesTableProps) {
  const [sort, setSort] = useState<SortState | null>(null);

  const onSort = (key: SortKey) =>
    setSort((prev) => {
      if (prev?.key !== key) return { key, dir: defaultDir[key] };
      // Third click on the same column returns to the original (server) order.
      if (prev.dir !== defaultDir[key]) return null;
      return { key, dir: prev.dir === 'asc' ? 'desc' : 'asc' };
    });

  const sorted = useMemo(() => {
    if (!sort) return rows;
    const central = rows.filter((r) => r.bank.isCentral);
    const others = rows.filter((r) => !r.bank.isCentral);
    const factor = sort.dir === 'asc' ? 1 : -1;
    others.sort((a, b) => {
      const av = sortValue(a, sort.key);
      const bv = sortValue(b, sort.key);
      // Missing values always sink to the bottom.
      if (av === null && bv === null) return 0;
      if (av === null) return 1;
      if (bv === null) return -1;
      if (typeof av === 'string' && typeof bv === 'string') {
        return av.localeCompare(bv, 'uz') * factor;
      }
      return ((av as number) - (bv as number)) * factor;
    });
    // CBU stays pinned on top as the reference rate.
    return [...central, ...others];
  }, [rows, sort]);

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="scrollbar-thin overflow-x-auto">
        <table className="w-full min-w-[328px] border-collapse text-sm">
          <caption className="sr-only">
            Bank kurslari. Ustun sarlavhasini bosib saralash mumkin.
          </caption>
          <thead className="bg-slate-50">
            <tr className="border-b border-slate-200">
              <SortHeader
                label="Bank"
                column="bank"
                sort={sort}
                onSort={onSort}
                align="left"
                className="pl-3 pr-1 sm:pl-4"
              />
              <SortHeader label="Xarid" column="buy" sort={sort} onSort={onSort} className="px-1" />
              <SortHeader
                label="Sotish"
                column="sell"
                sort={sort}
                onSort={onSort}
                className="px-1"
              />
              <SortHeader
                label="Spread"
                column="spread"
                sort={sort}
                onSort={onSort}
                className="pl-1 pr-3 sm:pr-4"
              />
            </tr>
          </thead>
          <tbody>
            {sorted.map((row) => {
              const name = bankName(row);
              const isCentral = row.bank.isCentral;
              const showOfficial =
                isCentral && row.buyRate === null && row.sellRate === null && row.cbRate !== null;
              const isBestBuy = !isCentral && row.buyRate !== null && row.buyRate === bestBuy;
              const isBestSell = !isCentral && row.sellRate !== null && row.sellRate === bestSell;

              return (
                <tr
                  key={row.bank.id}
                  className={cn(
                    'border-b border-slate-100 last:border-0 transition-colors',
                    isCentral ? 'bg-emerald-50/60' : 'hover:bg-slate-50',
                    !row.hasRate && 'text-slate-500',
                  )}
                >
                  <th scope="row" className="py-2.5 pl-3 pr-1 text-left font-normal sm:pl-4">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-1.5 gap-y-0.5">
                      <span
                        className={cn(
                          'line-clamp-2 break-words text-sm',
                          isCentral
                            ? 'font-semibold text-emerald-900'
                            : row.hasRate
                              ? 'font-medium text-slate-900'
                              : 'text-slate-600',
                        )}
                        title={name}
                      >
                        {name}
                      </span>
                      {isCentral && (
                        <Badge variant="brand" className="px-1.5 py-0 text-[10px]">
                          CBU
                        </Badge>
                      )}
                      {!row.hasRate && <span className="sr-only">(ma'lumot yo'q)</span>}
                    </div>
                  </th>

                  {showOfficial ? (
                    <td colSpan={3} className="py-2.5 pl-1 pr-3 text-right sm:pr-4">
                      <span className="mr-2 text-xs text-emerald-800">CBU rasmiy kursi</span>
                      <span className="num font-semibold text-emerald-900">
                        {formatRate(row.cbRate)}
                      </span>
                    </td>
                  ) : (
                    <>
                      <td className="whitespace-nowrap px-1 py-2.5 text-right">
                        <span
                          className={cn(
                            'num',
                            row.buyRate !== null
                              ? 'font-semibold text-slate-900'
                              : 'text-slate-500',
                          )}
                        >
                          {formatRate(row.buyRate)}
                        </span>
                        {isBestBuy && <BestMark label="eng yaxshi xarid" />}
                      </td>
                      <td className="whitespace-nowrap px-1 py-2.5 text-right">
                        <span
                          className={cn(
                            'num',
                            row.sellRate !== null
                              ? 'font-semibold text-slate-900'
                              : 'text-slate-500',
                          )}
                        >
                          {formatRate(row.sellRate)}
                        </span>
                        {isBestSell && <BestMark label="eng yaxshi sotish" />}
                      </td>
                      <td className="whitespace-nowrap py-2.5 pl-1 pr-3 text-right sm:pr-4">
                        <span
                          className={cn('num text-[13px] font-medium', spreadClass(row.spread))}
                        >
                          {formatRate(row.spread)}
                        </span>
                      </td>
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
