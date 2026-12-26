import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/cn';

interface Props {
  message?: string;
  className?: string;
  size?: 'sm' | 'md';
}

/** Centered spinner with a live-region label. */
export default function LoadingSpinner({ message = 'Yuklanmoqda...', className, size = 'md' }: Props) {
  return (
    <div role="status" aria-live="polite" className={cn('flex items-center justify-center py-12', className)}>
      <div className="flex flex-col items-center gap-3">
        <Loader2
          className={cn('animate-spin text-amber-300', size === 'sm' ? 'h-5 w-5' : 'h-7 w-7')}
          aria-hidden="true"
        />
        <span className="text-sm text-slate-400">{message}</span>
      </div>
    </div>
  );
}

export function Spinner({ className, label = 'Yuklanmoqda...' }: { className?: string; label?: string }) {
  return (
    <span role="status" className="inline-flex">
      <Loader2 className={cn('h-4 w-4 animate-spin', className)} aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </span>
  );
}
