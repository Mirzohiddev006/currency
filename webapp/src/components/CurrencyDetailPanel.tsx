import { AlertCircle, Landmark, Star } from 'lucide-react';
import { DetailSkeleton } from './ui/Skeleton';
import { ErrorState } from './ui/ErrorState';
import { EmptyState } from './ui/EmptyState';
import { TrendBadge } from './ui/TrendBadge';
import { CoverageBar } from './ui/CoverageBar';
import { CopyButton } from './ui/CopyButton';
import { RateTile } from './RateTile';
import { BankRatesTable } from './BankRatesTable';
import { useCurrencyDetails } from '../hooks/useCurrencyData';
import { formatDateOnly, formatRate, rateToPlain, toIsoAttr } from '../lib/utils';
import type { CurrencySummary } from '../types';

interface CurrencyDetailPanelProps {
  currencyCode: string;
}

function Section({
  title,
  aside,
  children,
}: {
  title: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  const id = `section-${title.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <section aria-labelledby={id}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h3 id={id} className="section-title">
          {title}
        </h3>
        {aside}
      </div>
      {children}
    </section>
  );
}

function StatRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2 px-3 py-2.5">
      <dt className="text-xs text-slate-600">{label}</dt>
      <dd className="num text-sm font-semibold text-slate-900">{children}</dd>
    </div>
  );
}

function OfficialRateCard({ summary }: { summary: CurrencySummary }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-700 to-emerald-900 p-5 text-white shadow-lg shadow-emerald-900/10">
      <Landmark
        className="pointer-events-none absolute -right-4 -top-4 h-28 w-28 text-white/[0.07]"
        aria-hidden="true"
      />
      <div className="relative flex items-start justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-100">
          CBU rasmiy kursi
        </p>
        <CopyButton
          value={rateToPlain(summary.cbRate)}
          label={`${summary.code} CBU kursini nusxalash`}
          className="-mr-2 -mt-2"
        />
      </div>
      <p className="relative mt-1 flex flex-wrap items-baseline gap-x-2">
        <span className="num text-4xl font-bold tracking-tight">{formatRate(summary.cbRate)}</span>
        <span className="text-sm font-medium text-emerald-100">UZS</span>
      </p>
      <div className="relative mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-emerald-100">
        <TrendBadge trend={summary.trend} diff={summary.diff} showLabel />
        <span>
          Sana:{' '}
          <time dateTime={toIsoAttr(summary.date)} className="font-medium text-white">
            {formatDateOnly(summary.date)}
          </time>
        </span>
      </div>
    </div>
  );
}

export function CurrencyDetailPanel({ currencyCode }: CurrencyDetailPanelProps) {
  const { data, isLoading, isError, isFetching, refetch } = useCurrencyDetails(currencyCode);

  if (isLoading) {
    return (
      <div role="status" aria-live="polite">
        <span className="sr-only">Yuklanmoqda…</span>
        <DetailSkeleton />
      </div>
    );
  }

  if (isError || !data) {
    return (
      <ErrorState
        onRetry={() => void refetch()}
        isRetrying={isFetching}
        description="Valyuta ma'lumotlarini yuklashda xatolik. Qayta urinib ko'ring."
        className="py-20"
      />
    );
  }

  const { summary, rows = [], missingBanks = [] } = data.data;
  const activeCount = rows.filter((r) => r.hasRate).length;

  return (
    <div className="space-y-7 p-4 motion-safe:animate-fade-in sm:p-6">
      {summary && (
        <>
          <OfficialRateCard summary={summary} />

          <Section title="Asosiy ko'rsatkichlar">
            <div className="grid grid-cols-2 gap-2.5">
              <RateTile kind="buy" size="md" label="Eng yaxshi xarid" value={summary.bestBuy} />
              <RateTile kind="sell" size="md" label="Eng yaxshi sotish" value={summary.bestSell} />
              <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-3">
                <p className="text-xs font-medium text-slate-600">O'rtacha xarid</p>
                <p className="num mt-0.5 text-lg font-semibold text-slate-900">
                  {formatRate(summary.averageBuy)}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white px-3.5 py-3">
                <p className="text-xs font-medium text-slate-600">O'rtacha sotish</p>
                <p className="num mt-0.5 text-lg font-semibold text-slate-900">
                  {formatRate(summary.averageSell)}
                </p>
              </div>
            </div>
          </Section>

          <Section title="Statistika">
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
              <dl className="grid grid-cols-2 gap-px bg-slate-100 [&>*]:bg-white">
                <StatRow label="Nominal">{summary.nominal}</StatRow>
                <StatRow label="O'zgarish">
                  <TrendBadge trend={summary.trend} diff={summary.diff} />
                </StatRow>
                <StatRow label="Hisobot bergan">
                  {summary.reportingBanks}/{summary.totalBanks}
                </StatRow>
                <StatRow label="Qamrov">{summary.coveragePercent}%</StatRow>
              </dl>
              <div className="border-t border-slate-100 px-3 py-3">
                <CoverageBar
                  percent={summary.coveragePercent}
                  label={`${summary.code} bo'yicha banklar qamrovi`}
                />
              </div>
            </div>
          </Section>
        </>
      )}

      {rows.length > 0 ? (
        <Section
          title="Bank kurslari"
          aside={
            <span className="num text-xs font-medium text-slate-600">{activeCount} ta faol</span>
          }
        >
          <BankRatesTable
            rows={rows}
            bestBuy={summary?.bestBuy ?? null}
            bestSell={summary?.bestSell ?? null}
          />
          {summary && (summary.bestBuy !== null || summary.bestSell !== null) && (
            <p className="mt-2 flex items-center gap-1 text-xs text-slate-600">
              <Star className="h-3.5 w-3.5 fill-current text-emerald-700" aria-hidden="true" />
              eng yaxshi kurs
            </p>
          )}
        </Section>
      ) : (
        <EmptyState
          title="Bank kurslari"
          description="Bu valyuta uchun bank ma'lumotlari mavjud emas"
        />
      )}

      {missingBanks.length > 0 && (
        <Section
          title="Ma'lumot bermagan"
          aside={
            <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-800">
              <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="num">{missingBanks.length} ta</span>
            </span>
          }
        >
          <ul className="flex flex-wrap gap-1.5">
            {missingBanks.map((bank) => (
              <li
                key={bank}
                className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-700"
              >
                {bank}
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}
