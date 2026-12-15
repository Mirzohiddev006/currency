import type { ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Info } from 'lucide-react';
import { cn } from '../../lib/cn';

export type AlertTone = 'success' | 'error' | 'info';

const tones: Record<AlertTone, { box: string; icon: typeof Info }> = {
  success: { box: 'border-emerald-500/25 bg-emerald-500/10 text-emerald-200', icon: CheckCircle2 },
  error: { box: 'border-rose-500/25 bg-rose-500/10 text-rose-200', icon: AlertTriangle },
  info: { box: 'border-sky-500/25 bg-sky-500/10 text-sky-200', icon: Info },
};

export function Alert({ tone = 'info', children, className }: { tone?: AlertTone; children: ReactNode; className?: string }) {
  const { box, icon: Icon } = tones[tone];
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      aria-live={tone === 'error' ? 'assertive' : 'polite'}
      className={cn('flex animate-fade-in items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm', box, className)}
    >
      <Icon className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}
