import { memo } from 'react';
import { ChevronRight } from 'lucide-react';
import { TrendBadge } from './ui/TrendBadge';
import { CoverageBar } from './ui/CoverageBar';
import { RateTile } from './RateTile';
import { formatRate } from '../lib/utils';
import type { CurrencySummary } from '../types';

interface CurrencyCardProps {
  currency: CurrencySummary;
  onOpen: (code: string) => void;
}

/**
 * Whole card is clickable via a "stretched" button, so screen readers get one
 * clear control per currency while the card content stays readable text.
 */
export const CurrencyCard = memo(function CurrencyCard({ currency, onOpen }: CurrencyCardProps) {
  const headingId = `cur-${currency.code}`;

  return (
    <article
      aria-labelledby={headingId}
      className="group relative flex flex-col rounded-2xl border border-slate-200 bg-white p-4 shadow-card transition-[border-color,box-shadow,transform] duration-200 hover:border-emerald-300 hover:shadow-card-hover motion-safe:hover:-translate-y-0.5 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-emerald-600 has-[:focus-visible]:ring-offset-2"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3
            id={headingId}
            className="text-lg font-bold leading-tight tracking-tight text-slate-900"
          >
            {currency.code}
          </h3>
          <p className="mt-0.5 truncate text-xs text-slate-600" title={currency.currency}>
            {currency.currency}
          </p>
        </div>
        <TrendBadge trend={currency.trend} diff={currency.diff} />
      </div>

      {/* CBU official rate */}
      <div className="mt-4">
        <p className="eyebrow">CBU kursi</p>
        <p className="mt-0.5 flex items-baseline gap-1.5">
          <span className="num text-2xl font-bold tracking-tight text-slate-900 sm:text-[1.7rem]">
            {formatRate(currency.cbRate)}
          </span>
          <span className="text-xs font-medium text-slate-500">UZS</span>
        </p>
      </div>

      {/* Best bank rates */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <RateTile kind="buy" label="Eng yaxshi xarid" value={currency.bestBuy} />
        <RateTile kind="sell" label="Eng yaxshi sotish" value={currency.bestSell} />
      </div>

      {/* Coverage */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="text-slate-600">
            <span className="num font-medium text-slate-900">
              {currency.reportingBanks}/{currency.totalBanks}
            </span>{' '}
            bank hisoboti
          </span>
          <span className="num font-medium text-slate-700">{currency.coveragePercent}%</span>
        </div>
        <CoverageBar
          percent={currency.coveragePercent}
          label={`${currency.code} bo'yicha banklar qamrovi`}
        />
      </div>

      {/* Action — stretched over the whole card */}
      <button
        type="button"
        onClick={() => onOpen(currency.code)}
        aria-label={`${currency.code} — ko'proq ko'rish`}
        className="mt-4 inline-flex items-center gap-1 self-start text-sm font-medium text-emerald-700 after:absolute after:inset-0 after:rounded-2xl after:content-[''] focus-visible:ring-0 focus-visible:ring-offset-0 group-hover:text-emerald-800"
      >
        Ko'proq ko'rish
        <ChevronRight
          className="h-4 w-4 transition-transform motion-safe:group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </button>
    </article>
  );
});
