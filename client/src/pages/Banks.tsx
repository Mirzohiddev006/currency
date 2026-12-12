import { startTransition, useEffect, useMemo, useRef, useState } from 'react';
import { Building2, ExternalLink, RefreshCw, Sparkles, WalletCards, Waves } from 'lucide-react';
import { api } from '../lib/api';
import { cn } from '../lib/cn';
import { errorMessage, formatDate, formatDateTime, formatNumber } from '../lib/format';
import type { BankBoard, BankDetails } from '../types';
import PageHeader, { Page } from '../components/layout/PageHeader';
import {
  Alert,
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
  TBody,
  TD,
  TH,
  THead,
  TR,
} from '../components/ui';

const DEFAULT_CURRENCY = 'USD';

function bankInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((chunk) => chunk[0]?.toUpperCase() || '')
    .join('');
}

function BankLogo({
  src,
  name,
  className,
  imageClassName,
  textClassName,
}: {
  src?: string | null;
  name: string;
  className: string;
  imageClassName?: string;
  textClassName?: string;
}) {
  const [imageFailed, setImageFailed] = useState(false);
  const initials = bankInitials(name);

  useEffect(() => {
    setImageFailed(false);
  }, [src]);

  return (
    <div className={className}>
      {src && !imageFailed ? (
        <img
          src={src}
          alt=""
          loading="lazy"
          className={imageClassName || 'h-full w-full object-contain'}
          onError={() => setImageFailed(true)}
        />
      ) : (
        <span aria-hidden="true" className={textClassName || 'font-display text-lg font-semibold text-slate-100'}>
          {initials || 'BK'}
        </span>
      )}
    </div>
  );
}

export default function BanksPage() {
  const [board, setBoard] = useState<BankBoard | null>(null);
  const [details, setDetails] = useState<BankDetails | null>(null);
  const [search, setSearch] = useState('');
  const [selectedBankCode, setSelectedBankCode] = useState<string | null>(null);
  const [loadingBoard, setLoadingBoard] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(true);
  const [boardFailed, setBoardFailed] = useState(false);
  const [refreshingBank, setRefreshingBank] = useState(false);
  const [refreshMsg, setRefreshMsg] = useState<{ text: string; ok: boolean } | null>(null);
  // Guards against out-of-order responses when switching banks quickly.
  const detailsRequest = useRef(0);
  const detailRef = useRef<HTMLElement>(null);

  useEffect(() => {
    void loadBoard();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!selectedBankCode) {
      return;
    }

    void loadDetails(selectedBankCode);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedBankCode]);

  const loadBoard = async (preferredCode?: string) => {
    setLoadingBoard(true);

    try {
      const { data } = await api.get('/banks', {
        params: { currency: DEFAULT_CURRENCY },
      });

      const nextBoard: BankBoard = data.data;
      setBoard(nextBoard);
      setBoardFailed(false);
      setSelectedBankCode((current) => {
        if (preferredCode && nextBoard.banks.some((bank) => bank.bank.code === preferredCode)) {
          return preferredCode;
        }

        if (current && nextBoard.banks.some((bank) => bank.bank.code === current)) {
          return current;
        }

        return nextBoard.banks.find((bank) => bank.hasRate)?.bank.code || nextBoard.banks[0]?.bank.code || null;
      });
    } catch {
      setBoard(null);
      setSelectedBankCode(null);
      setBoardFailed(true);
    } finally {
      setLoadingBoard(false);
    }
  };

  const loadDetails = async (bankCode: string) => {
    const requestId = ++detailsRequest.current;
    setLoadingDetails(true);

    try {
      const { data } = await api.get(`/banks/${bankCode}`);
      if (requestId !== detailsRequest.current) return;
      setDetails(data.data);
    } catch {
      if (requestId !== detailsRequest.current) return;
      setDetails(null);
    } finally {
      if (requestId === detailsRequest.current) setLoadingDetails(false);
    }
  };

  const handleSelectBank = (bankCode: string) => {
    startTransition(() => {
      setSelectedBankCode(bankCode);
    });
    // On stacked (single-column) layouts, bring the detail panel into view.
    if (window.matchMedia('(max-width: 1279px)').matches) {
      detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleBankRefresh = async () => {
    if (!selectedBankCode) {
      return;
    }

    setRefreshingBank(true);
    setRefreshMsg(null);

    try {
      const { data } = await api.post(`/admin/banks/${selectedBankCode}/refresh`);
      setRefreshMsg({ text: data.message || 'Yangilash boshlandi.', ok: true });
      setTimeout(() => {
        void loadBoard(selectedBankCode);
        void loadDetails(selectedBankCode);
      }, 5000);
    } catch (err: unknown) {
      setRefreshMsg({ text: errorMessage(err), ok: false });
    } finally {
      setRefreshingBank(false);
    }
  };

  const filteredBanks = useMemo(() => {
    const needle = search.toLowerCase().trim();
    if (!needle) {
      return board?.banks || [];
    }

    return (board?.banks || []).filter((item) => {
      const haystack = `${item.bank.name} ${item.bank.nameUz} ${item.bank.code}`.toLowerCase();
      return haystack.includes(needle);
    });
  }, [board?.banks, search]);

  const selectedBoardRow =
    board?.banks.find((item) => item.bank.code === selectedBankCode) || filteredBanks[0] || null;

  const selectedName = details?.bank.nameUz || selectedBoardRow?.bank.nameUz || 'Bank tanlang';
  const initialBoardLoading = loadingBoard && !board;
  const detailsLoading = loadingDetails && (!!selectedBankCode || loadingBoard);

  return (
    <Page>
      <PageHeader
        eyebrow={
          <Badge tone="info" icon={Sparkles} size="md" className="uppercase tracking-[0.16em]">
            Bank Atlas
          </Badge>
        }
        title="O'zbekistondagi 30 ta bankning bugungi dollar kursi"
        description="Sahifa ochilishi bilan kamida 30 ta bankning bugungi USD kursi ko'rinadi. Istalgan bankni bossangiz, rasmi va o'sha bankdagi mavjud valyutalarning joriy holati darhol yon panelda chiqadi."
      />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard compact label="Banklar" loading={initialBoardLoading} value={board?.totalBanks || 0} />
        <StatCard
          compact
          label="Kurs berganlar"
          loading={initialBoardLoading}
          value={`${board?.reportingBanks || 0}/${board?.totalBanks || 0}`}
        />
        <StatCard compact label="Standart valyuta" numeric value={board?.currency || DEFAULT_CURRENCY} />
        <StatCard
          compact
          label="Tanlangan bank"
          loading={initialBoardLoading}
          value={selectedBoardRow?.bank.nameUz || 'Bank tanlanmagan'}
          wrap
          valueClassName="text-base sm:text-lg font-medium"
        />
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        {/* ── Bank list ───────────────────────────────── */}
        <Card className="flex min-w-0 flex-col">
          <CardHeader
            eyebrow={
              <Badge tone="warning" icon={Waves} className="uppercase tracking-[0.14em]">
                Bugungi USD board
              </Badge>
            }
            title="Banklar ro'yxati"
            description="Default holatda barcha banklarning dollar xarid va sotish kursi."
          />

          <div className="flex flex-col gap-3 border-b border-surface-800 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
            <SearchInput
              label="Bank qidiring"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Bank qidiring..."
              className="w-full sm:flex-1"
            />
            <Button
              icon={RefreshCw}
              spinIcon
              loading={loadingBoard}
              onClick={() => void loadBoard(selectedBankCode || undefined)}
            >
              Yangilash
            </Button>
          </div>

          <div className="flex items-center justify-between gap-3 bg-surface-925/60 px-5 py-2.5 text-xs text-slate-400 sm:px-6">
            <span>{board?.date ? `${board.date} holatiga ko'ra` : "Bugungi ma'lumot yangilanmoqda"}</span>
            <span aria-live="polite">
              <span className="num text-slate-300">{filteredBanks.length}</span> ta bank ko'rinyapti
            </span>
          </div>

          {initialBoardLoading ? (
            <div className="space-y-2 p-3 sm:p-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-[84px] rounded-xl" />
              ))}
            </div>
          ) : boardFailed && !loadingBoard ? (
            <ErrorState onRetry={() => void loadBoard()} />
          ) : (
            <ul
              aria-label="Banklar ro'yxati"
              className="scrollbar-thin space-y-2 p-3 sm:p-4 xl:max-h-[calc(100vh-16rem)] xl:overflow-y-auto"
            >
              {filteredBanks.map((item) => {
                const isSelected = item.bank.code === selectedBankCode;

                return (
                  <li key={item.bank.code}>
                    <button
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => handleSelectBank(item.bank.code)}
                      className={cn(
                        'w-full rounded-xl border p-3.5 text-left transition-colors sm:p-4',
                        isSelected
                          ? 'border-amber-400/50 bg-amber-400/[0.06]'
                          : 'border-surface-800 bg-surface-950/30 hover:border-surface-700 hover:bg-surface-800/40',
                      )}
                    >
                      <div className="flex items-start gap-3 sm:gap-4">
                        <BankLogo
                          src={item.bank.logoUrl}
                          name={item.bank.nameUz}
                          className={cn(
                            'flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl border bg-white/[0.03]',
                            isSelected ? 'border-amber-400/30' : 'border-surface-700',
                          )}
                          imageClassName="h-8 w-8 object-contain"
                          textClassName="font-display text-sm font-semibold text-slate-200"
                        />

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                            <p className="truncate font-display text-[15px] font-semibold text-slate-100">{item.bank.nameUz}</p>
                            <Badge tone="neutral" mono>
                              {item.bank.code.toUpperCase()}
                            </Badge>
                            {item.hasRate ? <Badge tone="success">Faol</Badge> : <Badge tone="neutral">Kutilmoqda</Badge>}
                          </div>

                          <dl className="mt-3 grid grid-cols-3 gap-2">
                            <div>
                              <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Xarid</dt>
                              <dd className="num mt-0.5 text-base font-semibold text-emerald-300 sm:text-lg">
                                {formatNumber(item.buyRate)}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Sotish</dt>
                              <dd className="num mt-0.5 text-base font-semibold text-amber-300 sm:text-lg">
                                {formatNumber(item.sellRate)}
                              </dd>
                            </div>
                            <div>
                              <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Valyuta soni</dt>
                              <dd className="num mt-0.5 text-base font-semibold text-slate-100 sm:text-lg">
                                {item.availableCurrencies}
                              </dd>
                            </div>
                          </dl>

                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-xs text-slate-400">
                            <span>
                              Spread: <span className="num text-slate-300">{formatNumber(item.spread)}</span>
                            </span>
                            <span className="num">
                              {item.lastUpdated ? formatDateTime(item.lastUpdated) : 'Bugungi kurs hali kelmagan'}
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>
                  </li>
                );
              })}

              {!filteredBanks.length && (
                <li>
                  <EmptyState icon={Building2} message="Qidiruv bo'yicha bank topilmadi." />
                </li>
              )}
            </ul>
          )}
        </Card>

        {/* ── Bank detail ─────────────────────────────── */}
        <Card
          ref={detailRef}
          aria-labelledby="bank-detail-title"
          aria-busy={detailsLoading}
          className="min-w-0 scroll-mt-20 self-start xl:sticky xl:top-6"
        >
          <CardHeader
            titleId="bank-detail-title"
            eyebrow={
              <Badge tone="success" icon={WalletCards} className="uppercase tracking-[0.14em]">
                Bank detail
              </Badge>
            }
            title={selectedName}
            description="Bankning rasmi va hozir mavjud barcha valyutalari."
            actions={
              <>
                <Button
                  size="sm"
                  icon={RefreshCw}
                  spinIcon
                  loading={refreshingBank}
                  disabled={!selectedBankCode}
                  onClick={handleBankRefresh}
                >
                  {refreshingBank ? 'Yangilanmoqda...' : 'Bankni yangilash'}
                </Button>
                {details?.bank.website && (
                  <a
                    href={details.bank.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-surface-700 px-3 text-xs font-semibold text-slate-200 transition-colors hover:bg-surface-800 hover:text-white"
                  >
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                    Sayt
                  </a>
                )}
              </>
            }
          />

          <div className="space-y-5 p-5 sm:p-6">
            {refreshMsg?.text && <Alert tone={refreshMsg.ok ? 'success' : 'error'}>{refreshMsg.text}</Alert>}

            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <BankLogo
                src={details?.bank.logoUrl || selectedBoardRow?.bank.logoUrl}
                name={details?.bank.nameUz || selectedBoardRow?.bank.nameUz || 'Bank'}
                className="flex h-20 w-20 flex-shrink-0 items-center justify-center rounded-2xl border border-surface-700 bg-white/[0.03]"
                imageClassName="h-12 w-12 object-contain"
                textClassName="font-display text-2xl font-bold text-slate-100"
              />

              <dl className="grid flex-1 grid-cols-3 gap-2 sm:gap-3">
                <div className="rounded-xl border border-surface-800 bg-surface-950/40 p-3">
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">USD xarid</dt>
                  <dd className="num mt-1 text-lg font-semibold text-emerald-300 sm:text-xl">
                    {formatNumber(details?.summary.usdBuyRate ?? selectedBoardRow?.buyRate ?? null)}
                  </dd>
                </div>
                <div className="rounded-xl border border-surface-800 bg-surface-950/40 p-3">
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">USD sotish</dt>
                  <dd className="num mt-1 text-lg font-semibold text-amber-300 sm:text-xl">
                    {formatNumber(details?.summary.usdSellRate ?? selectedBoardRow?.sellRate ?? null)}
                  </dd>
                </div>
                <div className="rounded-xl border border-surface-800 bg-surface-950/40 p-3">
                  <dt className="text-[11px] font-medium uppercase tracking-wider text-slate-400">Valyutalar</dt>
                  <dd className="num mt-1 text-lg font-semibold text-slate-50 sm:text-xl">
                    {details?.summary.currencyCount ?? selectedBoardRow?.availableCurrencies ?? 0}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-surface-925/70 px-4 py-2.5 text-xs text-slate-400">
              <span>
                {details?.summary.lastUpdated
                  ? `Yangilangan: ${formatDateTime(details.summary.lastUpdated)}`
                  : "Yangilanish vaqti yo'q"}
              </span>
              <span>
                USD spread:{' '}
                <span className="num text-slate-200">
                  {formatNumber(details?.summary.usdSpread ?? selectedBoardRow?.spread ?? null)}
                </span>
              </span>
            </div>
          </div>

          {detailsLoading || details ? (
            <div className="border-t border-surface-800">
              <div className="flex items-center justify-between px-5 py-3 text-xs font-medium uppercase tracking-wider text-slate-400 sm:px-6">
                <span>Mavjud valyutalar</span>
                {details && <span className="num">{details.currencies.length} ta</span>}
              </div>
              <Table caption="Mavjud valyutalar" wrapperClassName="xl:max-h-[calc(100vh-30rem)] xl:min-h-[14rem]">
                <THead sticky>
                  <tr>
                    <TH>Valyuta</TH>
                    <TH numeric>MB</TH>
                    <TH numeric>Xarid</TH>
                    <TH numeric>Sotish</TH>
                    <TH numeric>Spread</TH>
                    <TH numeric className="hidden sm:table-cell">
                      Sana
                    </TH>
                  </tr>
                </THead>
                <TBody>
                  {detailsLoading || !details ? (
                    <SkeletonRows cols={6} rows={6} />
                  ) : (
                    details.currencies.map((currency) => (
                      <TR key={`${details.bank.code}-${currency.code}`}>
                        <TD>
                          <p className="num text-sm font-bold tracking-wider text-slate-100">{currency.code}</p>
                          <p className="max-w-[10rem] truncate text-xs text-slate-400" title={currency.currency}>
                            {currency.currency}
                          </p>
                        </TD>
                        <TD numeric muted>
                          {formatNumber(currency.cbRate, 2)}
                        </TD>
                        <TD numeric className="text-emerald-300">
                          {formatNumber(currency.buyRate)}
                        </TD>
                        <TD numeric className="text-amber-300">
                          {formatNumber(currency.sellRate)}
                        </TD>
                        <TD numeric>{formatNumber(currency.spread)}</TD>
                        <TD numeric muted className="hidden text-xs sm:table-cell">
                          {currency.lastUpdated ? formatDate(currency.lastUpdated) : '-'}
                        </TD>
                      </TR>
                    ))
                  )}
                </TBody>
              </Table>
            </div>
          ) : (
            <div className="border-t border-surface-800 p-5 sm:p-6">
              <EmptyState
                icon={Building2}
                message="Bank detaili yuklanmadi. Boshqa bankni tanlab yoki qayta yangilab ko'ring."
              />
            </div>
          )}
        </Card>
      </div>
    </Page>
  );
}
