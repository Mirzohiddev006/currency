import { cn, formatRate } from '../lib/utils';

export type RateKind = 'buy' | 'sell';

interface RateTileProps {
  kind: RateKind;
  label: string;
  value: number | null;
  size?: 'sm' | 'md';
  className?: string;
}

// Buy and sell use distinct hues + an explicit text label (never colour alone).
const kindStyles: Record<RateKind, { box: string; label: string; bar: string }> = {
  buy: { box: 'bg-sky-50/70 ring-sky-100', label: 'text-sky-800', bar: 'bg-sky-600' },
  sell: { box: 'bg-violet-50/70 ring-violet-100', label: 'text-violet-800', bar: 'bg-violet-600' },
};

export function RateTile({ kind, label, value, size = 'sm', className }: RateTileProps) {
  const s = kindStyles[kind];
  return (
    <div
      className={cn(
        'relative overflow-hidden rounded-xl ring-1 ring-inset',
        s.box,
        size === 'md' ? 'p-3.5' : 'px-3 py-2.5',
        className,
      )}
    >
      <span
        className={cn('absolute inset-y-2 left-0 w-1 rounded-r-full', s.bar)}
        aria-hidden="true"
      />
      <p className={cn('text-xs font-medium', s.label)}>{label}</p>
      <p
        className={cn(
          'num mt-0.5 font-semibold tracking-tight text-slate-900',
          size === 'md' ? 'text-xl' : 'text-base',
          value === null && 'text-slate-500',
        )}
      >
        {formatRate(value)}
      </p>
    </div>
  );
}
