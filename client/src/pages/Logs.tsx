import { useEffect, useState } from 'react';
import { RefreshCw, ScrollText } from 'lucide-react';
import { format } from 'date-fns';
import { api } from '../lib/api';
import { EMPTY_TEXT } from '../lib/empty';
import type { ScrapeLog } from '../types';
import PageHeader, { Page } from '../components/layout/PageHeader';
import ScrapeStatusBadge from '../components/ScrapeStatusBadge';
import { Badge, Button, Card, EmptyState, ErrorState, Skeleton } from '../components/ui';

/** Local calendar day (yyyy-MM-dd) — the time column is local too, so groups must match it. */
function localDay(iso: string): string {
  return format(new Date(iso), 'yyyy-MM-dd');
}

export default function Logs() {
  const [logs, setLogs] = useState<ScrapeLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/admin/logs?limit=100');
      setLogs(data.data);
      setLoadFailed(false);
    } catch {
      setLoadFailed(true);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const grouped = logs.reduce((acc: Record<string, ScrapeLog[]>, log) => {
    const day = localDay(log.createdAt);
    acc[day] = acc[day] || [];
    acc[day].push(log);
    return acc;
  }, {});

  const days = Object.entries(grouped).sort(([a], [b]) => b.localeCompare(a));
  const initialLoading = loading && !logs.length;

  return (
    <Page>
      <PageHeader
        title="Scraping Loglari"
        actions={
          <Button icon={RefreshCw} spinIcon loading={loading} onClick={load}>
            Yangilash
          </Button>
        }
      />

      {initialLoading ? (
        <Card className="space-y-3 p-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </Card>
      ) : loadFailed && !loading ? (
        <Card>
          <ErrorState onRetry={load} />
        </Card>
      ) : !days.length ? (
        <EmptyState icon={ScrollText} message={EMPTY_TEXT} />
      ) : (
        <div className="space-y-6">
          {days.map(([day, dayLogs]) => {
            const success = dayLogs.filter((l) => l.status === 'SUCCESS').length;
            const failed = dayLogs.filter((l) => l.status !== 'SUCCESS').length;
            const headingId = `logs-${day}`;

            return (
              <Card key={day} aria-labelledby={headingId}>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-surface-800 px-5 py-3.5 sm:px-6">
                  <h2 id={headingId} className="font-display text-sm font-semibold text-slate-100">
                    <time dateTime={day}>{format(new Date(`${day}T00:00:00`), 'dd MMMM yyyy')}</time>
                  </h2>
                  <div className="flex items-center gap-2">
                    <Badge tone="success" mono>
                      {success} muvaffaqiyat
                    </Badge>
                    {failed > 0 && (
                      <Badge tone="danger" mono>
                        {failed} xatolik
                      </Badge>
                    )}
                  </div>
                </div>

                <ul className="divide-y divide-surface-800/80">
                  {dayLogs.map((log, i) => (
                    <li
                      key={log.id || i}
                      className="flex flex-col gap-2 px-5 py-3 transition-colors hover:bg-surface-800/30 sm:flex-row sm:items-center sm:gap-4 sm:px-6"
                    >
                      <div className="flex min-w-0 flex-1 flex-col gap-1">
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
                          <span className="font-mono text-sm font-medium text-slate-100">{log.bankCode}</span>
                          <ScrapeStatusBadge status={log.status} />
                          {log.ratesCount != null && log.ratesCount > 0 && (
                            <span className="num text-xs text-slate-400">{log.ratesCount} kurs</span>
                          )}
                          {log.duration != null && log.duration > 0 && (
                            <span className="num text-xs text-slate-400">{log.duration}ms</span>
                          )}
                        </div>
                        {log.message && (
                          <p className="line-clamp-2 break-words text-xs text-rose-300" title={log.message}>
                            {log.message}
                          </p>
                        )}
                      </div>
                      <time
                        dateTime={log.createdAt}
                        className="num flex-shrink-0 text-xs text-slate-400 sm:text-right"
                      >
                        {format(new Date(log.createdAt), 'HH:mm:ss')}
                      </time>
                    </li>
                  ))}
                </ul>
              </Card>
            );
          })}
        </div>
      )}
    </Page>
  );
}
