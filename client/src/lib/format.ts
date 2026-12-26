import { formatDistanceToNow } from 'date-fns';

/** Same output as the previous per-page helper: '-' for null, uz-UZ grouping, max 2 decimals. */
export function formatNumber(value: number | null | undefined, minimumFractionDigits = 0): string {
  if (value === null || value === undefined) {
    return '-';
  }

  return value.toLocaleString('uz-UZ', {
    minimumFractionDigits,
    maximumFractionDigits: 2,
  });
}

/** Signed difference, e.g. "+12,5" / "-3". */
export function formatSigned(value: number, minimumFractionDigits = 2): string {
  return `${value > 0 ? '+' : ''}${formatNumber(value, minimumFractionDigits)}`;
}

export function formatCount(value: number | null | undefined): string {
  return (value ?? 0).toLocaleString();
}

export function timeAgo(value: string | Date): string {
  return formatDistanceToNow(new Date(value), { addSuffix: true });
}

export function formatDateTime(value: string | Date): string {
  return new Date(value).toLocaleString('uz-UZ');
}

export function formatDate(value: string | Date): string {
  return new Date(value).toLocaleDateString('uz-UZ');
}

/** Extracts the server's message from an axios error, with a fallback. */
export function errorMessage(err: unknown, fallback = 'Xatolik yuz berdi'): string {
  const data = (err as { response?: { data?: { message?: string; errors?: Record<string, string> } } })
    ?.response?.data;
  return data?.message || data?.errors?._ || fallback;
}
