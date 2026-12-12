import { Check, Copy } from 'lucide-react';
import { useCopyToClipboard } from '../../hooks/useCopyToClipboard';
import { cn } from '../../lib/utils';

interface CopyButtonProps {
  value: string;
  label: string;
  className?: string;
}

/** Copies a value; hidden when the Clipboard API is unavailable (e.g. non-HTTPS). */
export function CopyButton({ value, label, className }: CopyButtonProps) {
  const { copy, copied, isSupported } = useCopyToClipboard();
  if (!isSupported) return null;

  return (
    <button
      type="button"
      onClick={() => void copy(value)}
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium transition-colors',
        copied ? 'bg-white/20 text-white' : 'text-emerald-50 hover:bg-white/15 active:bg-white/25',
        className,
      )}
    >
      {copied ? (
        <Check className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Copy className="h-4 w-4" aria-hidden="true" />
      )}
      <span aria-live="polite">{copied ? 'Nusxa olindi' : 'Nusxalash'}</span>
    </button>
  );
}
