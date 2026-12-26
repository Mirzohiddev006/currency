import type { TrendDirection } from '../types';

export function cn(...classes: (string | undefined | false | null)[]): string {
  return classes.filter(Boolean).join(' ');
}

const LOCALE = 'uz-UZ';

/** Exchange rates always render with the same number of decimals so columns align. */
export function formatRate(value: number | null | undefined, decimals = 2): string {
  if (value === null || value === undefined || Number.isNaN(value)) return '—';
  return value.toLocaleString(LOCALE, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  });
}

/** Signed change with a real minus sign (U+2212) for readability. */
export function formatDiff(diff: number): string {
  if (diff === 0) return formatRate(0);
  const sign = diff > 0 ? '+' : '−';
  return `${sign}${formatRate(Math.abs(diff))}`;
}

/** Plain number for copying (no locale grouping), e.g. "12850.50". */
export function rateToPlain(value: number): string {
  return value.toFixed(2);
}

/**
 * The API returns two date shapes:
 *  - ISO timestamps (bank rates, market.lastUpdated)
 *  - CBU dates as "DD.MM.YYYY" (summary.date). `new Date()` cannot parse these
 *    reliably (it swaps day/month or returns Invalid Date), so parse them manually.
 */
export function parseApiDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const dmy = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/.exec(value.trim());
  if (dmy) {
    const [, d, m, y] = dmy;
    const date = new Date(Number(y), Number(m) - 1, Number(d));
    return Number.isNaN(date.getTime()) ? null : date;
  }
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

const dateFmt = new Intl.DateTimeFormat(LOCALE, {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const timeFmt = new Intl.DateTimeFormat(LOCALE, {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
});

/** "12-dekabr, 2026" */
export function formatDateOnly(value: string | null | undefined): string {
  const date = parseApiDate(value);
  return date ? dateFmt.format(date) : value || '—';
}

/** "14:30" */
export function formatTime(value: string | null | undefined): string {
  const date = parseApiDate(value);
  return date ? timeFmt.format(date) : '—';
}

/** "12-dekabr, 2026 · 14:30" */
export function formatDateTime(value: string | null | undefined): string {
  const date = parseApiDate(value);
  if (!date) return value || '—';
  return `${dateFmt.format(date)} · ${timeFmt.format(date)}`;
}

export function toIsoAttr(value: string | null | undefined): string | undefined {
  return parseApiDate(value)?.toISOString();
}

export const TREND_LABEL: Record<TrendDirection, string> = {
  up: "O'sdi",
  down: 'Tushdi',
  flat: "O'zgarmadi",
};

export type CoverageTone = 'good' | 'mid' | 'low';

export function getCoverageTone(percent: number): CoverageTone {
  if (percent >= 80) return 'good';
  if (percent >= 50) return 'mid';
  return 'low';
}

export function percentOf(part: number, total: number): number {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}
