import { RefreshCw, TrendingUp } from 'lucide-react';
import { cn, formatDateTime, formatTime, toIsoAttr } from '../../lib/utils';

interface HeaderProps {
  lastUpdated?: string | null;
  isFetching?: boolean;
  isError?: boolean;
}

export function Header({ lastUpdated, isFetching, isError }: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md supports-[backdrop-filter]:bg-white/70">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <div className="flex min-w-0 items-center gap-3">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-700 shadow-sm"
            aria-hidden="true"
          >
            <TrendingUp className="h-5 w-5 text-white" />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-base font-bold leading-tight text-slate-900 sm:text-lg">
              Valyuta Kurslari
            </h1>
            <p className="truncate text-xs leading-tight text-slate-600">O'zbekiston banklari</p>
          </div>
        </div>

        {/* Live status */}
        <div className="flex shrink-0 items-center gap-3">
          {lastUpdated && (
            <p className="hidden text-xs text-slate-600 md:block">
              <time dateTime={toIsoAttr(lastUpdated)} title={formatDateTime(lastUpdated)}>
                {formatDateTime(lastUpdated)}
              </time>
            </p>
          )}
          {/* Not a live region: background refresh runs every minute and would be noisy. */}
          <div
            className={cn(
              'inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium ring-1 ring-inset',
              isError
                ? 'bg-amber-50 text-amber-800 ring-amber-200'
                : 'bg-emerald-50 text-emerald-800 ring-emerald-200',
            )}
          >
            {isFetching ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 motion-safe:animate-spin" aria-hidden="true" />
                <span>Yangilanmoqda…</span>
              </>
            ) : (
              <>
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  {!isError && (
                    <span className="absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-75 motion-safe:animate-ping" />
                  )}
                  <span
                    className={cn(
                      'relative inline-flex h-2 w-2 rounded-full',
                      isError ? 'bg-amber-500' : 'bg-emerald-600',
                    )}
                  />
                </span>
                <span>{isError ? 'Xatolik' : 'Jonli'}</span>
                {lastUpdated && (
                  <span className="num font-normal md:hidden">· {formatTime(lastUpdated)}</span>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
