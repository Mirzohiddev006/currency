import { cn, getCoverageTone } from '../../lib/utils';

interface CoverageBarProps {
  percent: number;
  label: string;
  className?: string;
}

const toneClass = {
  good: 'bg-emerald-600',
  mid: 'bg-amber-500',
  low: 'bg-rose-500',
} as const;

/** Bank coverage meter. The exact % is always printed next to it, so colour is supplementary. */
export function CoverageBar({ percent, label, className }: CoverageBarProps) {
  const value = Math.max(0, Math.min(percent, 100));
  return (
    <div
      role="meter"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={value}
      aria-valuetext={`${value}%`}
      className={cn('h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80', className)}
    >
      <div
        className={cn(
          'h-full rounded-full transition-[width] duration-700 ease-out',
          toneClass[getCoverageTone(value)],
        )}
        style={{ width: `${value}%` }}
      />
    </div>
  );
}
