import type { ComponentType, ReactNode } from 'react';
import { cn } from '../../lib/cn';

export type BadgeTone = 'success' | 'danger' | 'warning' | 'info' | 'neutral' | 'accent';

const tones: Record<BadgeTone, string> = {
  success: 'bg-emerald-500/10 text-emerald-300 ring-emerald-500/25',
  danger: 'bg-rose-500/10 text-rose-300 ring-rose-500/25',
  warning: 'bg-amber-500/10 text-amber-300 ring-amber-500/25',
  info: 'bg-sky-500/10 text-sky-300 ring-sky-500/25',
  neutral: 'bg-slate-500/10 text-slate-300 ring-slate-500/25',
  accent: 'bg-amber-400/15 text-amber-200 ring-amber-400/30',
};

export interface BadgeProps {
  tone?: BadgeTone;
  icon?: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  /** Monospace + tabular figures (codes, numbers). */
  mono?: boolean;
  size?: 'sm' | 'md';
  className?: string;
  children: ReactNode;
}

export function Badge({ tone = 'neutral', icon: Icon, mono, size = 'sm', className, children }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex w-fit items-center gap-1 whitespace-nowrap rounded-full font-medium ring-1 ring-inset',
        size === 'sm' ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs',
        mono && 'num',
        tones[tone],
        className,
      )}
    >
      {Icon && <Icon className={size === 'sm' ? 'h-3 w-3' : 'h-3.5 w-3.5'} aria-hidden="true" />}
      {children}
    </span>
  );
}

/** Small coloured dot + text, used for live/status markers. */
export function StatusDot({ tone = 'success', pulse = false }: { tone?: BadgeTone; pulse?: boolean }) {
  const colors: Record<BadgeTone, string> = {
    success: 'bg-emerald-400',
    danger: 'bg-rose-400',
    warning: 'bg-amber-400',
    info: 'bg-sky-400',
    neutral: 'bg-slate-400',
    accent: 'bg-amber-300',
  };
  return (
    <span className="relative inline-flex h-2 w-2" aria-hidden="true">
      {pulse && <span className={cn('absolute inline-flex h-full w-full animate-ping rounded-full opacity-60', colors[tone])} />}
      <span className={cn('relative inline-flex h-2 w-2 rounded-full', colors[tone])} />
    </span>
  );
}
