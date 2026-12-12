import { useDeferredValue, useMemo, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AlertTriangle, RefreshCw, SearchX } from 'lucide-react';
import { Header } from './components/layout/Header';
import { CurrencyCard } from './components/CurrencyCard';
import { CurrencySearch, normalizeQuery } from './components/CurrencySearch';
import { Drawer } from './components/ui/Drawer';
import { CurrencyDetailPanel } from './components/CurrencyDetailPanel';
import { OverviewStats } from './components/OverviewStats';
import { useDrawer } from './hooks/useDrawer';
import { useOverview } from './hooks/useCurrencyData';
import { CurrencyCardSkeleton, StatsSkeleton } from './components/ui/Skeleton';
import { ErrorState } from './components/ui/ErrorState';
import { EmptyState } from './components/ui/EmptyState';
import { cn } from './lib/utils';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
    },
  },
});

const GRID = 'grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4';
const DRAWER_TITLE_ID = 'currency-drawer-title';

function AppContent() {
  const { isOpen, selectedCurrency, open, close } = useDrawer();
  const { data: overview, isLoading, isError, isFetching, refetch } = useOverview();
  const [query, setQuery] = useState('');
  const deferredQuery = useDeferredValue(query);

  const currencies = useMemo(() => overview?.currencies ?? [], [overview]);

  // Client-side filter over the already-loaded list (code or name).
  const filtered = useMemo(() => {
    const q = normalizeQuery(deferredQuery);
    if (!q) return currencies;
    return currencies.filter(
      (c) => c.code.toLowerCase().includes(q) || normalizeQuery(c.currency).includes(q),
    );
  }, [currencies, deferredQuery]);

  const selectedSummary = selectedCurrency
    ? currencies.find((c) => c.code === selectedCurrency)
    : undefined;

  const retry = () => void refetch();

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-slate-50 to-slate-100/70">
      <a
        href="#main"
        className="sr-only z-50 rounded-lg bg-white px-4 py-2 text-sm font-medium text-slate-900 shadow-lg focus:not-sr-only focus:fixed focus:left-4 focus:top-3"
      >
        Asosiy kontentga o'tish
      </a>

      <Header
        lastUpdated={overview?.market.lastUpdated}
        isFetching={isFetching && !isLoading}
        isError={isError && !!overview}
      />

      <main id="main" className="mx-auto max-w-7xl px-4 pb-12 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        {/* Background refresh failed but we still have data: keep showing it. */}
        {isError && overview && (
          <div
            role="alert"
            className="mb-5 flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              Valyuta kurslarini yuklashda xatolik yuz berdi. Iltimos, qayta urinib ko'ring.
            </p>
            <button
              type="button"
              onClick={retry}
              disabled={isFetching}
              className="btn-ghost shrink-0 self-start bg-white text-amber-900 ring-1 ring-inset ring-amber-200 hover:bg-amber-100 disabled:opacity-70 sm:self-auto"
            >
              <RefreshCw
                className={cn('h-4 w-4', isFetching && 'motion-safe:animate-spin')}
                aria-hidden="true"
              />
              Qayta yuklash
            </button>
          </div>
        )}

        {/* Market overview */}
        <section aria-label="Bozor ko'rsatkichlari">
          {overview ? <OverviewStats market={overview.market} /> : isLoading && <StatsSkeleton />}
        </section>

        {/* Currencies */}
        <section aria-labelledby="currencies-title" className="mt-8">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 id="currencies-title" className="text-lg font-semibold text-slate-900">
                Valyutalar
              </h2>
              {overview && currencies.length > 0 && (
                <p className="num mt-0.5 text-sm text-slate-600" aria-live="polite">
                  {filtered.length === currencies.length
                    ? `${currencies.length} ta`
                    : `${filtered.length} / ${currencies.length} ta`}
                </p>
              )}
            </div>
            {overview && currencies.length > 0 && (
              <CurrencySearch value={query} onChange={setQuery} />
            )}
          </div>

          {isLoading && (
            <div role="status" aria-live="polite">
              <span className="sr-only">Yuklanmoqda…</span>
              <div className={GRID}>
                {Array.from({ length: 8 }).map((_, i) => (
                  <CurrencyCardSkeleton key={i} />
                ))}
              </div>
            </div>
          )}

          {isError && !overview && (
            <div className="rounded-2xl border border-slate-200 bg-white shadow-card">
              <ErrorState
                onRetry={retry}
                isRetrying={isFetching}
                description="Valyuta kurslarini yuklashda xatolik yuz berdi. Iltimos, qayta urinib ko'ring."
              />
            </div>
          )}

          {overview && currencies.length === 0 && (
            <EmptyState
              title="Valyutalar topilmadi"
              description="Hozircha kurs ma'lumotlari mavjud emas. Keyinroq qayta urinib ko'ring."
            />
          )}

          {overview && currencies.length > 0 && filtered.length === 0 && (
            <EmptyState
              icon={SearchX}
              title="Valyutalar topilmadi"
              description={`"${query.trim()}" bo'yicha hech narsa topilmadi.`}
              action={
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="btn-ghost ring-1 ring-inset ring-slate-300"
                >
                  Qidiruvni tozalash
                </button>
              }
            />
          )}

          {filtered.length > 0 && (
            <ul className={GRID} aria-label="Valyutalar ro'yxati">
              {filtered.map((currency) => (
                <li key={currency.code} className="flex [&>article]:flex-1">
                  <CurrencyCard currency={currency} onOpen={open} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <footer className="mt-14 border-t border-slate-200 pt-6 text-center">
          <p className="text-xs leading-relaxed text-slate-600">
            Ma'lumotlar O'zbekiston tijorat banklaridan to'planadi.
            <br className="sm:hidden" /> CBU — Markaziy bank rasmiy kursi.
          </p>
        </footer>
      </main>

      <Drawer
        isOpen={isOpen}
        onClose={close}
        labelledBy={DRAWER_TITLE_ID}
        header={
          <div className="min-w-0">
            <h2 id={DRAWER_TITLE_ID} className="text-lg font-bold leading-tight text-slate-900">
              {selectedCurrency ? `${selectedCurrency} — Batafsil` : ''}
            </h2>
            {selectedSummary && (
              <p className="truncate text-sm text-slate-600">{selectedSummary.currency}</p>
            )}
          </div>
        }
      >
        {selectedCurrency && <CurrencyDetailPanel currencyCode={selectedCurrency} />}
      </Drawer>
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AppContent />
    </QueryClientProvider>
  );
}
