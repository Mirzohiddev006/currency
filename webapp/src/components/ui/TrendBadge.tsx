import { ArrowDown, ArrowUp, Minus } from 'lucide-react';
import { Badge } from './Badge';
import { cn, formatDiff, TREND_LABEL } from '../../lib/utils';
import type { TrendDirection } from '../../types';

interface TrendBadgeProps {
  trend: TrendDirection;
  diff: number;
  /** Show the word (O'sdi / Tushdi / O'zgarmadi) next to the number. */
  showLabel?: boolean;
  size?: 'sm' | 'md';
  className?: string;
}

const icons = { up: ArrowUp, down: ArrowDown, flat: Minus } as const;

/**
 * Trend is never conveyed by colour alone: arrow icon + signed number,
 * plus the word (visible or screen-reader only).
 */
export function TrendBadge({ trend, diff, showLabel, size = 'sm', className }: TrendBadgeProps) {
  const Icon = icons[trend];
  const label = TREND_LABEL[trend];

  return (
    <Badge
      variant={trend}
      title={`${label}: ${formatDiff(diff)}`}
      className={cn(size === 'md' && 'px-2.5 py-1 text-sm', className)}
    >
      <Icon
        className={size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5'}
        aria-hidden="true"
        strokeWidth={2.5}
      />
      <span className="num">{formatDiff(diff)}</span>
      {showLabel ? (
        <span className="font-normal">· {label}</span>
      ) : (
        <span className="sr-only">({label})</span>
      )}
    </Badge>
  );
}
