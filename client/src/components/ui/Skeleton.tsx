import { cn } from '../../lib/cn';

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('animate-shimmer rounded-lg bg-surface-800/80', className)} />;
}

/** Skeleton rows for a table body while it loads. */
export function SkeletonRows({ rows = 6, cols }: { rows?: number; cols: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, r) => (
        <tr key={r} aria-hidden="true">
          {Array.from({ length: cols }).map((__, c) => (
            <td key={c} className="px-4 py-3.5 first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6">
              <Skeleton className={cn('h-4', c === 0 ? 'w-32' : 'w-16', c === cols - 1 && 'ml-auto')} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
