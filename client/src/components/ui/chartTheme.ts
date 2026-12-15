/** Shared Recharts styling so every chart matches the design system. */
export const chartTheme = {
  axisTick: { fill: '#94a3b8', fontSize: 12 },
  grid: '#1e293b',
  tooltip: {
    contentStyle: {
      background: '#0f172a',
      border: '1px solid #334155',
      borderRadius: 12,
      color: '#e2e8f0',
      boxShadow: '0 12px 40px -12px rgba(0,0,0,0.8)',
      fontSize: 13,
    },
    itemStyle: { color: '#e2e8f0', fontVariantNumeric: 'tabular-nums' as const },
    labelStyle: { color: '#94a3b8', marginBottom: 4 },
    cursor: { fill: 'rgba(148,163,184,0.06)' },
  },
  series: {
    requests: '#fbbf24',
    users: '#34d399',
  },
  palette: ['#fbbf24', '#34d399', '#38bdf8', '#a78bfa', '#fb7185', '#f97316'],
} as const;
