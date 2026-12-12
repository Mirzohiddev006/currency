import { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { MessageSquare, UserPlus } from 'lucide-react';
import { api } from '../lib/api';
import { EMPTY_TEXT } from '../lib/empty';
import { formatCount } from '../lib/format';
import type { AnalyticsData } from '../types';
import PageHeader, { Page } from '../components/layout/PageHeader';
import { Card, CardHeader, EmptyState, ErrorState, SegmentedControl, Skeleton, StatCard, chartTheme } from '../components/ui';

const COLORS = chartTheme.palette;
const DAY_OPTIONS = [7, 14, 30].map((d) => ({ value: d, label: `${d} kun` }));

function ChartBox({ loading, empty, label, children }: { loading: boolean; empty: boolean; label: string; children: React.ReactNode }) {
  if (loading) return <Skeleton className="h-[240px] w-full" />;
  if (empty) return <EmptyState message={EMPTY_TEXT} className="h-[240px]" />;
  return (
    <div role="img" aria-label={label}>
      {children}
    </div>
  );
}

export default function Analytics() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [days, setDays] = useState(7);
  const [loading, setLoading] = useState(true);
  const [loadFailed, setLoadFailed] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get(`/admin/analytics?days=${days}`);
      setData(res.data.data);
      setLoadFailed(false);
    } catch {
      setLoadFailed(true);
    }
    setLoading(false);
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days]);

  const requestsByDay = data
    ? Object.entries(data.requestsByDay || {})
        .sort()
        .map(([date, count]) => ({ date: date.slice(5), count }))
    : [];

  const usersByDay = data
    ? Object.entries(data.usersByDay || {})
        .sort()
        .map(([date, count]) => ({ date: date.slice(5), count }))
    : [];

  const commandsData = (data?.topCommands || []).slice(0, 8);
  const maxCommand = commandsData[0]?.count || 1;

  return (
    <Page>
      <PageHeader
        title="Analitika"
        actions={<SegmentedControl label="Davr" options={DAY_OPTIONS} value={days} onChange={setDays} />}
      />

      {loadFailed && !loading ? (
        <Card>
          <ErrorState onRetry={load} />
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <StatCard
              icon={MessageSquare}
              tone="amber"
              loading={loading}
              value={formatCount(data?.totalRequests)}
              label={`Jami so'rovlar (${days} kun)`}
            />
            <StatCard
              icon={UserPlus}
              tone="emerald"
              loading={loading}
              value={formatCount(data?.totalNewUsers)}
              label={`Yangi foydalanuvchilar (${days} kun)`}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader title="Kunlik so'rovlar" />
              <div className="p-4 sm:p-5">
                <ChartBox loading={loading} empty={!requestsByDay.length} label="Kunlik so'rovlar">
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={requestsByDay} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                      <CartesianGrid stroke={chartTheme.grid} vertical={false} />
                      <XAxis dataKey="date" tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
                      <YAxis tick={chartTheme.axisTick} axisLine={false} tickLine={false} allowDecimals={false} />
                      <Tooltip {...chartTheme.tooltip} />
                      <Bar dataKey="count" fill={chartTheme.series.requests} radius={[6, 6, 0, 0]} maxBarSize={36} name="So'rovlar" />
                    </BarChart>
                  </ResponsiveContainer>
                </ChartBox>
              </div>
            </Card>

            <Card>
              <CardHeader title="Yangi foydalanuvchilar" />
              <div className="p-4 sm:p-5">
                <ChartBox loading={loading} empty={!usersByDay.length} label="Yangi foydalanuvchilar">
                  <ResponsiveContainer width="100%" height={240}>
                    <LineChart data={usersByDay} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                      <CartesianGrid stroke={chartTheme.grid} vertical={false} />
                      <XAxis dataKey="date" tick={chartTheme.axisTick} axisLine={false} tickLine={false} />
                      <YAxis tick={chartTheme.axisTick} axisLine={false} tickLine={false} allowDecimals={false} />
                      <Tooltip {...chartTheme.tooltip} cursor={{ stroke: '#334155' }} />
                      <Line
                        type="monotone"
                        dataKey="count"
                        stroke={chartTheme.series.users}
                        strokeWidth={2}
                        dot={{ fill: chartTheme.series.users, r: 3 }}
                        activeDot={{ r: 5 }}
                        name="Yangi users"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </ChartBox>
              </div>
            </Card>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader title="Top buyruqlar" />
              <div className="px-5 py-5 sm:px-6">
                {loading ? (
                  <div className="space-y-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <Skeleton key={i} className="h-5 w-full" />
                    ))}
                  </div>
                ) : commandsData.length ? (
                  <ol className="space-y-3">
                    {commandsData.map((item, i) => (
                      <li key={`${item.command}-${i}`} className="flex items-center gap-3">
                        <span className="num w-5 text-xs text-slate-400">{i + 1}</span>
                        <span className="w-24 flex-shrink-0 truncate font-mono text-sm text-slate-200 sm:w-32" title={item.command}>
                          {item.command}
                        </span>
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-800" aria-hidden="true">
                          <div
                            className="h-full rounded-full transition-all"
                            style={{ width: `${(item.count / maxCommand) * 100}%`, background: COLORS[i % COLORS.length] }}
                          />
                        </div>
                        <span className="num w-12 text-right text-xs text-slate-300">{formatCount(item.count)}</span>
                      </li>
                    ))}
                  </ol>
                ) : (
                  <EmptyState message={EMPTY_TEXT} />
                )}
              </div>
            </Card>

            <Card>
              <CardHeader title="Buyruqlar taqsimoti" />
              <div className="p-4 sm:p-5">
                <ChartBox loading={loading} empty={!commandsData.length} label="Buyruqlar taqsimoti">
                  <ResponsiveContainer width="100%" height={240}>
                    <PieChart>
                      <Pie
                        data={commandsData.slice(0, 6)}
                        cx="50%"
                        cy="45%"
                        innerRadius={58}
                        outerRadius={88}
                        paddingAngle={2}
                        stroke="#0f172a"
                        dataKey="count"
                        nameKey="command"
                      >
                        {commandsData.slice(0, 6).map((_, index) => (
                          <Cell key={index} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip {...chartTheme.tooltip} />
                      <Legend iconType="circle" iconSize={8} wrapperStyle={{ color: '#cbd5e1', fontSize: '12px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </ChartBox>
              </div>
            </Card>
          </div>
        </>
      )}
    </Page>
  );
}
