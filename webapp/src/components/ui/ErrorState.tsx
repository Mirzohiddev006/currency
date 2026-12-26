import { AlertTriangle, RefreshCw } from 'lucide-react';
import { cn } from '../../lib/utils';

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  isRetrying?: boolean;
  className?: string;
}

export function ErrorState({
  title = 'Xatolik yuz berdi',
  description = "Ma'lumotlarni yuklashda muammo bo'ldi. Iltimos, qayta urinib ko'ring.",
  onRetry,
  isRetrying,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn('flex flex-col items-center justify-center px-6 py-14 text-center', className)}
    >
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-50 text-rose-700 ring-1 ring-inset ring-rose-200">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </div>
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-slate-600">{description}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          disabled={isRetrying}
          className="btn-primary mt-6 disabled:cursor-wait disabled:opacity-70"
        >
          <RefreshCw
            className={cn('h-4 w-4', isRetrying && 'motion-safe:animate-spin')}
            aria-hidden="true"
          />
          Qayta yuklash
        </button>
      )}
    </div>
  );
}
