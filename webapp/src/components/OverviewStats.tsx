import { BarChart3, Building2, CheckCircle2, Clock, type LucideIcon } from 'lucide-react';
import { formatDateOnly, formatTime, percentOf, toIsoAttr } from '../lib/utils';
import type { RatesOverview } from '../types';

interface OverviewStatsProps {
  market: RatesOverview['market'];
}

interface StatProps {
  label: string;
  icon: LucideIcon;
  iconClass: string;
  value: React.ReactNode;
  subtext: React.ReactNode;
}

function Stat({ label, icon: Icon, iconClass, value, subtext }: StatProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-card">
      <dt className="flex items-center gap-2 text-xs font-medium text-slate-600">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${iconClass}`}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="truncate">{label}</span>
      </dt>
      <dd className="mt-3">
        <span className="num block text-xl font-bold leading-tight tracking-tight text-slate-900 sm:text-2xl">
          {value}
        </span>
        <span className="mt-0.5 block truncate text-xs text-slate-600">{subtext}</span>
      </dd>
    </div>
  );
}

export function OverviewStats({ market }: OverviewStatsProps) {
  // Only commercial banks report buy/sell rates (the CBU is counted in totalBanks),
  // so coverage is measured against commercial banks.
  const coveragePercent = percentOf(market.reportingBanks, market.commercialBanks);

  return (
    <dl className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Stat
        label="Valyutalar"
        icon={BarChart3}
        iconClass="bg-emerald-50 text-emerald-700"
        value={market.totalCurrencies}
        subtext="kuzatilmoqda"
      />
      <Stat
        label="Hisobot bergan"
        icon={CheckCircle2}
        iconClass="bg-sky-50 text-sky-700"
        value={`${market.reportingBanks}/${market.commercialBanks}`}
        subtext={`${coveragePercent}% qamrov`}
      />
      <Stat
        label="Jami banklar"
        icon={Building2}
        iconClass="bg-violet-50 text-violet-700"
        value={market.totalBanks}
        subtext={`${market.commercialBanks} tijorat`}
      />
      <Stat
        label="Oxirgi yangilanish"
        icon={Clock}
        iconClass="bg-amber-50 text-amber-700"
        value={
          market.lastUpdated ? (
            <time dateTime={toIsoAttr(market.lastUpdated)}>{formatTime(market.lastUpdated)}</time>
          ) : (
            '—'
          )
        }
        subtext={market.lastUpdated ? formatDateOnly(market.lastUpdated) : "Ma'lumot yo'q"}
      />
    </dl>
  );
}
