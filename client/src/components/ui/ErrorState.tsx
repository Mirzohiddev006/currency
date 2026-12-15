import { AlertCircle, RefreshCw } from 'lucide-react';
import { cn } from '../../lib/cn';
import { Button } from './Button';

interface Props {
  message?: string;
  onRetry?: () => void;
  retrying?: boolean;
  className?: string;
}

export default function ErrorState({ message = 'Xatolik yuz berdi', onRetry, retrying, className }: Props) {
  return (
    <div role="alert" className={cn('flex flex-col items-center justify-center gap-4 px-6 py-12 text-center', className)}>
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-rose-500/25 bg-rose-500/10">
        <AlertCircle className="h-6 w-6 text-rose-300" aria-hidden="true" />
      </div>
      <div>
        <p className="font-display font-semibold text-slate-100">Xatolik</p>
        <p className="mt-1 max-w-sm text-sm text-slate-400">{message}</p>
      </div>
      {onRetry && (
        <Button variant="secondary" size="sm" icon={RefreshCw} spinIcon loading={retrying} onClick={onRetry}>
          Qayta urinish
        </Button>
      )}
    </div>
  );
}
