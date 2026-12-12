import { cn } from '../../lib/utils';

type BadgeVariant = 'neutral' | 'brand' | 'up' | 'down' | 'flat' | 'warning';

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
  title?: string;
}

// All text/background pairs meet WCAG AA (>= 4.5:1).
const variants: Record<BadgeVariant, string> = {
  neutral: 'bg-slate-100 text-slate-700 ring-slate-200',
  brand: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  up: 'bg-emerald-50 text-emerald-800 ring-emerald-200',
  down: 'bg-rose-50 text-rose-800 ring-rose-200',
  flat: 'bg-slate-100 text-slate-700 ring-slate-200',
  warning: 'bg-amber-50 text-amber-800 ring-amber-200',
};

export function Badge({ variant = 'neutral', children, className, title }: BadgeProps) {
  return (
    <span
      title={title}
      className={cn(
        'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset',
        variants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}
