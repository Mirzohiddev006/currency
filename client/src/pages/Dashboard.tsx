import { useEffect, useState } from 'react';
import { Activity, Building2, RefreshCw, Users, Zap } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { api } from '../lib/api';
import { EMPTY_TEXT } from '../lib/empty';
import { errorMessage, formatCount, timeAgo } from '../lib/format';
import PageHeader, { Page } from '../components/layout/PageHeader';
import ScrapeStatusBadge from '../components/ScrapeStatusBadge';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardHeader,
  EmptyState,
  ErrorState,
  Skeleton,
  StatCard,
  StatusDot,
  Table,
  TBody,
  TD,
  TH,
  THead,
  TR,
  TableStateRow,
  chartTheme,
} from '../components/ui';

interface Stats {
  users: { total: number; active: number; newToday: number };
  requests: { today: number };
  banks: { total: number; active: number };
  lastUpdate: string | null;
  scrapeLogs: {
    bankCode: string;
    status: string;
    createdAt: string;
    ratesCount?: number;
    duration?: number;
  }[];
}

interface Analytics {
  requestsByDay: Record<string, number>;
  usersByDay: Record<string, number>;
  topCommands: { command: string; count: number }[];
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [refreshMsg, setRefreshMsg] = useState<{ text: string; ok: boolean } | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const loadStats = async () => {
    try {
      const [statsRes, analyticsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/analytics?days=7'),
      ]);

      setStats(statsRes.data.data);
      setAnalytics(analyticsRes.data.data);
      setLoadFailed(false);
    } catch {
      setStats(null);
      setAnalytics(null);
      setLoadFailed(true);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadStats();
    const interval = setInterval(loadStats, 30000);
    return () => clearInterval(interval);
  }, []);

  const handleRefresh = async () => {
    setRefreshing(true);
    setRefreshMsg(null);

    try {
      const { data } = await api.post('/admin/refresh');
      setRefreshMsg({ text: data.message, ok: true });
      setTimeout(loadStats, 5000);
    } catch (err: unknown) {
      setRefreshMsg({ text: errorMessage(err), ok: false });
    }

    setRefreshing(false);
  };

  const chartData = analytics
    ? Object.entries(analytics.requestsByDay || {})
        .sort(([a], [b]) => a.localeCompare(b))
        .map(([date, count]) => ({
          date: date.slice(5),
          requests: count,
          users: (analytics.usersByDay || {})[date] || 0,
        }))
    : [];

  const topCommands = (analytics?.topCommands || []).slice(0, 6);
  const maxCommand = topCommands[0]?.count || 1;
  const logs = (stats?.scrapeLogs || []).slice(0, 10);

  return (
    <Page>
      <PageHeader
        title="Dashboard"
        description={
          loading ? (
            <Skeleton className="mt-1 h-4 w-48" />
          ) : stats?.lastUpdate ? (
            `Oxirgi yangilanish: ${timeAgo(stats.lastUpdate)}`
          ) : (
            'Hali yangilanmagan'
          )
        }
        actions={
          <Button variant="primary" size="lg" icon={RefreshCw} spinIcon loading={refreshing} onClick={handleRefresh}>
            {refreshing ? 'Yangilanmoqda...' : 'Kurslarni yangilash'}
          </Button>
        }
      >
        {refreshMsg?.text && (
          <Alert tone={refreshMsg.ok ? 'success' : 'error'} className="md:ml-auto md:max-w-md">
            {refreshMsg.text}
          </Alert>
        )}
      </PageHeader>

      {!loading && loadFailed ? (
        <Card>
          <ErrorState onRetry={loadStats} />
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={Users}
              tone="amber"
              label="Jami foydalanuvchilar"
              loading={loading}
              value={formatCount(stats?.users.total)}
              meta={
                stats?.users.newToday ? (
                  <Badge tone="success" mono>
                    +{stats.users.newToday} bugun
                  </Badge>
                ) : undefined
              }
            />
            <StatCard
              icon={Activity}
              tone="emerald"
              label="Faol foydalanuvchilar"
              loading={loading}
              value={formatCount(stats?.users.active)}
            />
            <StatCard
              icon={Zap}
              tone="violet"
              label="Bugungi so'rovlar"
              loading={loading}
              value={formatCount(stats?.requests.today)}
            />
            <StatCard
              icon={Building2}
              tone="sky"
              label="Faol banklar"
              loading={loading}
              value={`${stats?.banks.active || 0}/${stats?.banks.total || 0}`}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader
                title="So'rovlar (7 kun)"
                actions={
                  <Badge tone="success" size="md">
                    <StatusDot tone="success" pulse />
                    Jonli
                  </Badge>
                }
              />
              <div className="px-2 pb-4 pt-4 sm:px-4">
                <div className="mb-2 flex items-center gap-4 px-3 text-xs text-slate-400" aria-hidden="true">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full" style={{ background: chartTheme.series.requests }} />
                    So'rovlar
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full" style={{ background: chartTheme.series.users }} />
                    Yangi users
                  </span>
                </div>
                {loading ? (
                  <Skeleton className="mx-3 h-[220px]" />
                ) : chartData.length ? (
                  <div role="img" aria-label="So'rovlar (7 kun)">
                    <ResponsiveContainer width="100%" height={220}>
                      <AreaChart data={chartData} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
                        <defs>
                          <linearGradient id="reqGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={chartTheme.series.requests} stopOpacity={0.3} />
                            <stop offset="95%" stopColor={chartTheme.series.requests} stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="userGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor={chartTheme.series.users} stopOpacity={0.3} />
                            <stop offset="95%" stopColor={chartTheme.series.users} stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid stroke={chartTheme.grid} vertical={false} />
                        <XAxis dataKey="date" tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
                        <YAxis tick={chartTheme.axisTick} axisLine={false} tickLine={false} allowDecimals={false} />
                        <Tooltip {...chartTheme.tooltip} />
                        <Area type="monotone" dataKey="requests" stroke={chartTheme.series.requests} fill="url(#reqGrad)" strokeWidth={2} name="So'rovlar" />
                        <Area type="monotone" dataKey="users" stroke={chartTheme.series.users} fill="url(#userGrad)" strokeWidth={2} name="Yangi users" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <EmptyState className="mx-3" message={EMPTY_TEXT} />
                )}
              </div>
            </Card>

            <Card>
              <CardHeader title="Top buyruqlar" />
              <div className="px-5 py-5 sm:px-6">
                {loading ? (
                  <div className="space-y-4">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Skeleton key={i} className="h-7 w-full" />
                    ))}
                  </div>
                ) : topCommands.length ? (
                  <ol className="space-y-3.5">
                    {topCommands.map((item, index) => (
                      <li key={`${item.command}-${index}`} className="flex items-center gap-3">
                        <span className="num w-4 text-xs text-slate-400">{index + 1}</span>
                        <div className="min-w-0 flex-1">
                          <div className="mb-1.5 flex items-center justify-between gap-2">
                            <span className="truncate font-mono text-sm text-slate-200">{item.command}</span>
                            <span className="num text-xs text-slate-300">{formatCount(item.count)}</span>
                          </div>
                          <div className="h-1.5 overflow-hidden rounded-full bg-surface-800" aria-hidden="true">
                            <div
                              className="h-full rounded-full bg-amber-400"
                              style={{ width: `${(item.count / maxCommand) * 100}%` }}
                            />
                          </div>
                        </div>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <EmptyState message={EMPTY_TEXT} />
                )}
              </div>
            </Card>
          </div>

          <Card>
            <CardHeader
              title="So'nggi scraping loglari"
              actions={<span className="num text-xs text-slate-400">{stats?.scrapeLogs?.length || 0} ta log</span>}
            />
            <Table caption="So'nggi scraping loglari">
              <THead>
                <tr>
                  <TH>Bank</TH>
                  <TH>Status</TH>
                  <TH numeric>Kurslar</TH>
                  <TH numeric>Davomiylik</TH>
                  <TH numeric>Vaqt</TH>
                </tr>
              </THead>
              <TBody>
                {loading ? (
                  <TableStateRow colSpan={5}>
                    <Skeleton className="my-2 h-24 w-full" />
                  </TableStateRow>
                ) : logs.length ? (
                  logs.map((log, index) => (
                    <TR key={`${log.bankCode}-${index}`}>
                      <TD>
                        <span className="font-mono text-slate-100">{log.bankCode}</span>
                      </TD>
                      <TD>
                        <ScrapeStatusBadge status={log.status} />
                      </TD>
                      <TD numeric>{log.ratesCount || '-'}</TD>
                      <TD numeric muted>
                        {log.duration ? `${log.duration}ms` : '-'}
                      </TD>
                      <TD muted className="whitespace-nowrap text-right text-xs">
                        <time dateTime={log.createdAt} title={new Date(log.createdAt).toLocaleString('uz-UZ')}>
                          {timeAgo(log.createdAt)}
                        </time>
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
          </Card>
        </>
      )}
    </Page>
  );
}
