import { useEffect, useRef, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  Building2,
  Landmark,
  Minus,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import { api } from '../lib/api';
import { EMPTY_TEXT } from '../lib/empty';
import { cn } from '../lib/cn';
import { formatDate, formatNumber, formatSigned } from '../lib/format';
import type { CurrencyDetails, RatesOverview, TrendDirection } from '../types';
import PageHeader, { Page } from '../components/layout/PageHeader';
import {
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  SearchInput,
  Skeleton,
  SkeletonRows,
  StatCard,
  Table,
  TableStateRow,
  TBody,
  TD,
  TH,
  THead,
  TR,
} from '../components/ui';

const FEATURED_CURRENCIES = ['USD', 'EUR', 'RUB', 'GBP', 'CNY', 'JPY', 'KZT', 'TRY'];
const DEFAULT_CURRENCY = 'USD';

function trendMeta(trend: TrendDirection) {
  if (trend === 'up') {
    return {
      icon: ArrowUpRight,
      tone: 'success' as const,
      text: 'text-emerald-300',
      card: 'from-emerald-500/15 via-emerald-500/5 to-transparent',
      label: 'Oshgan',
    };
  }

  if (trend === 'down') {
    return {
      icon: ArrowDownRight,
      tone: 'danger' as const,
      text: 'text-rose-300',
      card: 'from-rose-500/15 via-rose-500/5 to-transparent',
      label: 'Pasaygan',
    };
  }

  return {
    icon: Minus,
    tone: 'neutral' as const,
    text: 'text-slate-300',
    card: 'from-slate-500/10 via-slate-500/5 to-transparent',
    label: "O'zgarmagan",
  };
}

export default function RatesPage() {
  const [overview, setOverview] = useState<RatesOverview | null>(null);
  const [currencyDetails, setCurrencyDetails] = useState<CurrencyDetails | null>(null);
  const [selectedCurrency, setSelectedCurrency] = useState(DEFAULT_CURRENCY);
  const [search, setSearch] = useState('');
  const [loadingOverview, setLoadingOverview] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(true);
  const [overviewFailed, setOverviewFailed] = useState(false);
  const [detailsFailed, setDetailsFailed] = useState(false);
  // Guards against out-of-order responses when switching currencies quickly.
  const detailsRequest = useRef(0);
  const summaryRef = useRef<HTMLElement>(null);

  useEffect(() => {
    void Promise.all([loadOverview(), loadCurrencyDetails(DEFAULT_CURRENCY)]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadOverview = async () => {
    setLoadingOverview(true);
    try {
      const { data } = await api.get('/rates/overview');
      setOverview(data.data);
      setOverviewFailed(false);
    } catch {
      setOverview(null);
      setOverviewFailed(true);
    } finally {
      setLoadingOverview(false);
    }
  };

  const loadCurrencyDetails = async (code: string) => {
    const requestId = ++detailsRequest.current;
    setSelectedCurrency(code);
    setLoadingDetails(true);
    try {
      const { data } = await api.get(`/rates/${code}`);
      if (requestId !== detailsRequest.current) return;
      setCurrencyDetails(data.data);
      setDetailsFailed(false);
    } catch {
      if (requestId !== detailsRequest.current) return;
      setCurrencyDetails(null);
      setDetailsFailed(true);
    } finally {
      if (requestId === detailsRequest.current) setLoadingDetails(false);
    }
  };

  const handleRefresh = async () => {
    await Promise.all([loadOverview(), loadCurrencyDetails(selectedCurrency)]);
  };

  const selectFromGrid = (code: string) => {
    void loadCurrencyDetails(code);
    summaryRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const filteredCurrencies =
    overview?.currencies.filter((currency) => {
      const needle = search.toLowerCase();
      return currency.code.toLowerCase().includes(needle) || currency.currency.toLowerCase().includes(needle);
    }) || [];

  const selectedSummary = currencyDetails?.summary;
  const selectedTrend = selectedSummary ? trendMeta(selectedSummary.trend) : trendMeta('flat');
  const selectedRows = currencyDetails?.rows || [];
  const SelectedTrendIcon = selectedTrend.icon;
  const respondedCount = selectedRows.filter((row) => !row.bank.isCentral && row.hasRate).length;

  return (
    <Page>
      <PageHeader
        eyebrow={
          <Badge tone="success" icon={Sparkles} size="md" className="uppercase tracking-[0.16em]">
            Currency Intelligence
          </Badge>
        }
        title="Barcha CBU kurslari va bank coverage bir joyda"
        description="Markaziy bankdagi har bir valyuta uchun nechta bank kurs berganini, eng yaxshi xarid va sotish nuqtalarini hamda trendni bir ekranda kuzatishingiz mumkin."
        actions={
          <Button icon={RefreshCw} spinIcon loading={loadingOverview || loadingDetails} onClick={() => void handleRefresh()}>
            Yangilash
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard compact label="CBU valyutalari" loading={loadingOverview && !overview} value={overview?.market.totalCurrencies || 0} />
        <StatCard
          compact
          label="Faol banklar"
          loading={loadingOverview && !overview}
          value={`${overview?.market.reportingBanks || 0}/${overview?.market.commercialBanks || 0}`}
        />
        <StatCard compact label="Tanlangan valyuta" value={selectedCurrency} numeric />
        <StatCard
          compact
          label="Oxirgi snapshot"
          loading={loadingOverview && !overview}
          value={selectedSummary?.date || overview?.currencies[0]?.date || '-'}
          valueClassName="text-base sm:text-lg font-medium"
          numeric
        />
      </div>

      <div role="toolbar" aria-label="Kurslar" className="flex flex-wrap gap-2">
        {FEATURED_CURRENCIES.map((currency) => {
          const active = selectedCurrency === currency;
          return (
            <button
              key={currency}
              type="button"
              aria-pressed={active}
              onClick={() => void loadCurrencyDetails(currency)}
              className={cn(
                'h-9 rounded-full px-4 font-mono text-sm font-semibold transition-colors',
                active
                  ? 'bg-amber-400 text-surface-950 shadow-[0_8px_24px_-12px_rgba(251,191,36,0.6)]'
                  : 'border border-surface-700 bg-surface-900 text-slate-200 hover:border-surface-600 hover:bg-surface-800',
              )}
            >
              {currency}
            </button>
          );
        })}
      </div>

      <section ref={summaryRef} className="grid scroll-mt-20 gap-4 xl:grid-cols-[1.35fr_0.95fr]" aria-busy={loadingDetails}>
        <Card className={cn('overflow-hidden bg-gradient-to-br p-5 sm:p-6', selectedTrend.card)}>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <Badge tone={selectedTrend.tone} icon={SelectedTrendIcon} size="md">
                {selectedTrend.label}
              </Badge>
              <h2 className="num mt-4 text-3xl font-bold tracking-wide text-slate-50">
                {selectedSummary ? selectedSummary.code : selectedCurrency}
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                {selectedSummary?.currency || 'Tanlangan valyuta uchun maʼlumot yuklanmoqda'}
              </p>
            </div>
            <div className="rounded-2xl border border-surface-700/70 bg-surface-950/50 px-4 py-3 text-right">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">MB kursi</p>
              {loadingDetails ? (
                <Skeleton className="ml-auto mt-2 h-9 w-36" />
              ) : (
                <p className="num mt-1.5 text-3xl font-semibold text-slate-50">
                  {selectedSummary ? formatNumber(selectedSummary.cbRate, 2) : '-'}
                </p>
              )}
              <p className={cn('num mt-1 text-sm', selectedTrend.text)}>
                {selectedSummary ? formatSigned(selectedSummary.diff) : '-'}
              </p>
            </div>
          </div>

          <dl className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-surface-700/60 bg-surface-950/40 p-4">
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">Eng yaxshi xarid</dt>
              <dd className="num mt-2 text-2xl font-semibold text-emerald-300">{formatNumber(selectedSummary?.bestBuy ?? null)}</dd>
            </div>
            <div className="rounded-xl border border-surface-700/60 bg-surface-950/40 p-4">
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">Eng yaxshi sotish</dt>
              <dd className="num mt-2 text-2xl font-semibold text-amber-300">{formatNumber(selectedSummary?.bestSell ?? null)}</dd>
            </div>
            <div className="rounded-xl border border-surface-700/60 bg-surface-950/40 p-4">
              <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">Coverage</dt>
              <dd className="num mt-2 text-2xl font-semibold text-slate-50">
                {selectedSummary ? `${selectedSummary.reportingBanks}/${selectedSummary.totalBanks}` : '-'}
              </dd>
              <dd className="mt-1 text-xs text-slate-400">
                {selectedSummary ? `${selectedSummary.coveragePercent}% bank` : 'Maʼlumot kutilmoqda'}
              </dd>
            </div>
          </dl>
        </Card>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1">
          <StatCard
            compact
            icon={Landmark}
            tone="emerald"
            label="O'rtacha xarid"
            numeric
            loading={loadingDetails}
            value={formatNumber(selectedSummary?.averageBuy ?? null)}
          />
          <StatCard
            compact
            icon={Building2}
            tone="amber"
            label="O'rtacha sotish"
            numeric
            loading={loadingDetails}
            value={formatNumber(selectedSummary?.averageSell ?? null)}
          />
          <Card padded className="sm:col-span-2 xl:col-span-1">
            <h3 className="text-xs font-medium uppercase tracking-wider text-slate-400">Kurs chiqmagan banklar</h3>
            {currencyDetails?.missingBanks.length ? (
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {currencyDetails.missingBanks.map((name) => (
                  <li key={name}>
                    <Badge tone="neutral" size="md">
                      {name}
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm leading-6 text-slate-300">
                Barcha faol banklardan kurs kelgan yoki ma'lumot hali yangilanmoqda.
              </p>
            )}
          </Card>
        </div>
      </section>

      <Card>
        <CardHeader
          title={`${selectedCurrency} bo'yicha bank taqqoslash`}
          description="Faol banklar kesimida mavjud kurslar va bo'sh coverage joylari."
          actions={
            <Badge tone="neutral" size="md" mono>
              {respondedCount} ta bank javob berdi
            </Badge>
          }
        />
        {detailsFailed && !loadingDetails ? (
          <ErrorState onRetry={() => void loadCurrencyDetails(selectedCurrency)} />
        ) : (
          <Table caption={`${selectedCurrency} bo'yicha bank taqqoslash`} wrapperClassName="max-h-[36rem]">
            <THead sticky>
              <tr>
                <TH>Bank</TH>
                <TH numeric>Xarid</TH>
                <TH numeric>Sotish</TH>
                <TH numeric>Spread</TH>
                <TH>Status</TH>
              </tr>
            </THead>
            <TBody>
              {loadingDetails ? (
                <SkeletonRows cols={5} rows={8} />
              ) : selectedRows.length ? (
                selectedRows.map((row) => (
                  <TR key={row.bank.code} highlight={row.bank.isCentral}>
                    <TD>
                      <div className="flex items-center gap-3">
                        <span
                          className={cn(
                            'num inline-flex h-7 min-w-[2.75rem] items-center justify-center rounded-lg px-2 text-[11px] font-semibold ring-1 ring-inset',
                            row.bank.isCentral
                              ? 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/25'
                              : 'bg-surface-800 text-slate-300 ring-surface-700',
                          )}
                          aria-hidden="true"
                        >
                          {row.bank.code.toUpperCase().slice(0, 3)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-100">{row.bank.nameUz}</p>
                          {row.bank.isCentral && <p className="text-xs text-slate-400">Markaziy bank</p>}
                        </div>
                      </div>
                    </TD>
                    <TD numeric className="text-emerald-300">
                      {formatNumber(row.buyRate)}
                    </TD>
                    <TD numeric className="text-amber-300">
                      {formatNumber(row.sellRate)}
                    </TD>
                    <TD numeric>{formatNumber(row.spread)}</TD>
                    <TD>
                      {row.hasRate ? <Badge tone="success">Yangilangan</Badge> : <Badge tone="neutral">Kutilmoqda</Badge>}
                    </TD>
                  </TR>
                ))
              ) : (
                <TableStateRow colSpan={5}>
                  <EmptyState className="my-3" message={EMPTY_TEXT} />
                </TableStateRow>
              )}
            </TBody>
          </Table>
        )}
      </Card>

      <Card>
        <CardHeader
          title="Markaziy bankning barcha valyutalari"
          description="CBU kursi, kunlik trend va qaysi valyuta nechta bankda borligi."
          actions={
            <SearchInput
              label="Valyuta qidirish"
              placeholder="USD, yuan, yen..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="w-full sm:w-64"
            />
          }
        />
        <div className="p-5 sm:p-6">
          {loadingOverview && !overview ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <Skeleton key={i} className="h-[132px] rounded-2xl" />
              ))}
            </div>
          ) : overviewFailed ? (
            <ErrorState onRetry={() => void loadOverview()} />
          ) : filteredCurrencies.length ? (
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {filteredCurrencies.map((currency) => {
                const meta = trendMeta(currency.trend);
                const Icon = meta.icon;
                const active = selectedCurrency === currency.code;

                return (
                  <li key={currency.code}>
                    <button
                      type="button"
                      aria-pressed={active}
                      onClick={() => selectFromGrid(currency.code)}
                      className={cn(
                        'w-full rounded-2xl border p-4 text-left transition-colors',
                        active
                          ? 'border-amber-400/50 bg-amber-400/[0.07]'
                          : 'border-surface-800 bg-surface-950/40 hover:border-surface-700 hover:bg-surface-800/40',
                      )}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="num text-sm font-bold tracking-[0.12em] text-slate-100">{currency.code}</p>
                          <p className="mt-0.5 truncate text-xs text-slate-400">{currency.currency}</p>
                        </div>
                        <span
                          className={cn(
                            'inline-flex rounded-full p-1.5 ring-1 ring-inset',
                            meta.tone === 'success' && 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/25',
                            meta.tone === 'danger' && 'bg-rose-500/10 text-rose-300 ring-rose-500/25',
                            meta.tone === 'neutral' && 'bg-slate-500/10 text-slate-300 ring-slate-500/25',
                          )}
                        >
                          <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                          <span className="sr-only">{meta.label}</span>
                        </span>
                      </div>

                      <p className="num mt-4 text-2xl font-semibold text-slate-50">{formatNumber(currency.cbRate, 2)}</p>
                      <div className="mt-1.5 flex items-center justify-between text-xs">
                        <span className={cn('num', meta.text)}>{formatSigned(currency.diff)}</span>
                        <span className="text-slate-400">
                          <span className="num">{currency.coveragePercent}%</span> coverage
                        </span>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState message={EMPTY_TEXT} />
          )}
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Bank coverage leaderboard"
          description="Har bir bank nechta valyuta kursini berayotganini ko'rsatadi."
          actions={
            <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
              <span className="num">{overview?.market.totalCurrencies || 0}</span> ta CBU valyutasi asosida
            </span>
          }
        />
        <div className="p-5 sm:p-6">
          {loadingOverview && !overview ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-44 rounded-2xl" />
              ))}
            </div>
          ) : overview?.banks.length ? (
            <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {overview.banks.map((bank) => (
                <li key={bank.bank.code} className="rounded-2xl border border-surface-800 bg-surface-950/40 p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <p className="truncate font-display text-base font-semibold text-slate-100">{bank.bank.nameUz}</p>
                      <p className="num mt-1 text-xs uppercase tracking-wider text-slate-400">
                        {bank.ratesCount}/{bank.totalCurrencies} ta kurs
                      </p>
                    </div>
                    <Badge tone="accent" size="md" mono>
                      {bank.coveragePercent}%
                    </Badge>
                  </div>

                  <div
                    className="mt-4 h-2 overflow-hidden rounded-full bg-surface-800"
                    role="progressbar"
                    aria-label={bank.bank.nameUz}
                    aria-valuenow={bank.coveragePercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                  >
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-amber-300"
                      style={{ width: `${bank.coveragePercent}%` }}
                    />
                  </div>

                  <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
                    <span>
                      Yo'q valyutalar: <span className="num text-slate-300">{bank.missingCurrencies}</span>
                    </span>
                    <span className="num">{bank.lastUpdated ? formatDate(bank.lastUpdated) : '-'}</span>
                  </div>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {bank.supportedCurrencies.slice(0, 6).map((currency) => (
                      <Badge key={`${bank.bank.code}-${currency}`} tone="neutral" mono>
                        {currency}
                      </Badge>
                    ))}
                    {bank.supportedCurrencies.length > 6 && (
                      <Badge tone="neutral" mono>
                        +{bank.supportedCurrencies.length - 6}
                      </Badge>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <EmptyState message={EMPTY_TEXT} />
          )}
        </div>
      </Card>
    </Page>
  );
}
