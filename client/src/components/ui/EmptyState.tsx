import type { ComponentType, ReactNode } from 'react';
import { Inbox } from 'lucide-react';
import { cn } from '../../lib/cn';

interface Props {
  icon?: ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
  message: ReactNode;
  title?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export default function EmptyState({ icon: Icon = Inbox, title, message, action, className }: Props) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-surface-700 bg-surface-950/40 px-6 py-10 text-center',
        className,
      )}
    >
      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-surface-700 bg-surface-900 text-slate-400">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </div>
      {title && <p className="font-display font-semibold text-slate-100">{title}</p>}
      <p className="max-w-sm text-sm text-slate-400">{message}</p>
      {action}
    </div>
  );
}
