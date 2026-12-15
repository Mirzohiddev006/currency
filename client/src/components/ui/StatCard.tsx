import type { ComponentType, ReactNode } from 'react';
import { cn } from '../../lib/cn';
import { Skeleton } from './Skeleton';

export type StatTone = 'amber' | 'emerald' | 'sky' | 'violet' | 'rose' | 'slate';

const toneClasses: Record<StatTone, string> = {
  amber: 'bg-amber-400/10 text-amber-300 ring-amber-400/20',
  emerald: 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/20',
  sky: 'bg-sky-500/10 text-sky-300 ring-sky-500/20',
  violet: 'bg-violet-500/10 text-violet-300 ring-violet-500/20',
  rose: 'bg-rose-500/10 text-rose-300 ring-rose-500/20',
  slate: 'bg-slate-500/10 text-slate-300 ring-slate-500/20',
};

export interface StatCardProps {
  label: ReactNode;
  value: ReactNode;
  icon?: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  tone?: StatTone;
  /** Extra line/badge shown top-right or under the value. */
  meta?: ReactNode;
  footer?: ReactNode;
  loading?: boolean;
  /** Render value in monospace tabular figures (rates). */
  numeric?: boolean;
  valueClassName?: string;
  className?: string;
  compact?: boolean;
  /** Allow the value to wrap onto two lines instead of truncating (long text values). */
  wrap?: boolean;
}

export function StatCard({
  label,
  value,
  icon: Icon,
  tone = 'slate',
  meta,
  footer,
  loading,
  numeric,
  valueClassName,
  className,
  compact,
  wrap,
}: StatCardProps) {
  return (
    <div
      className={cn(
        'flex flex-col rounded-2xl border border-surface-800 bg-surface-900/80 shadow-card',
        compact ? 'gap-2 p-4' : 'gap-4 p-5',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</p>
        {Icon && (
          <span className={cn('flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl ring-1 ring-inset', toneClasses[tone])}>
            <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
          </span>
        )}
      </div>
      <div className="min-w-0">
        {loading ? (
          <Skeleton className={cn(compact ? 'h-7 w-20' : 'h-9 w-24')} />
        ) : (
          <p
            className={cn(
              'font-semibold text-slate-50',
              wrap ? 'line-clamp-2 break-words' : 'truncate',
              numeric ? 'num' : 'font-display tabular-nums',
              compact ? 'text-2xl' : 'text-3xl',
              valueClassName,
            )}
          >
            {value}
          </p>
        )}
        {meta && <div className="mt-1.5">{meta}</div>}
      </div>
      {footer && <div className="border-t border-surface-800 pt-3 text-xs text-slate-400">{footer}</div>}
    </div>
  );
}
