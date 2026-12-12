import type { HTMLAttributes, ReactNode, TdHTMLAttributes, ThHTMLAttributes } from 'react';
import { cn } from '../../lib/cn';

export interface TableProps {
  /** Accessible table caption (visually hidden unless `showCaption`). */
  caption: string;
  showCaption?: boolean;
  className?: string;
  /** Classes for the scroll wrapper (e.g. max height). */
  wrapperClassName?: string;
  children: ReactNode;
}

export function Table({ caption, showCaption, className, wrapperClassName, children }: TableProps) {
  return (
    <div
      className={cn('scrollbar-thin relative w-full overflow-x-auto', wrapperClassName)}
      role="region"
      aria-label={caption}
      tabIndex={0}
    >
      <table className={cn('w-full border-collapse text-left text-sm', className)}>
        <caption className={showCaption ? 'pb-3 text-left text-sm text-slate-400' : 'sr-only'}>{caption}</caption>
        {children}
      </table>
    </div>
  );
}

export function THead({ children, sticky }: { children: ReactNode; sticky?: boolean }) {
  return (
    <thead className={cn('bg-surface-925/95 text-xs uppercase tracking-wide text-slate-400', sticky && 'sticky top-0 z-10 backdrop-blur')}>
      {children}
    </thead>
  );
}

export function TBody({ children }: { children: ReactNode }) {
  return <tbody className="divide-y divide-surface-800/80">{children}</tbody>;
}

export interface THProps extends ThHTMLAttributes<HTMLTableCellElement> {
  numeric?: boolean;
}

export function TH({ numeric, className, children, scope = 'col', ...rest }: THProps) {
  return (
    <th
      scope={scope}
      className={cn(
        'whitespace-nowrap border-b border-surface-800 px-4 py-3 font-semibold first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6',
        numeric && 'text-right',
        className,
      )}
      {...rest}
    >
      {children}
    </th>
  );
}

export interface TRProps extends HTMLAttributes<HTMLTableRowElement> {
  highlight?: boolean;
}

export function TR({ highlight, className, children, ...rest }: TRProps) {
  return (
    <tr className={cn('transition-colors hover:bg-surface-800/40', highlight && 'bg-emerald-500/[0.06]', className)} {...rest}>
      {children}
    </tr>
  );
}

export interface TDProps extends TdHTMLAttributes<HTMLTableCellElement> {
  numeric?: boolean;
  muted?: boolean;
}

export function TD({ numeric, muted, className, children, ...rest }: TDProps) {
  return (
    <td
      className={cn(
        'px-4 py-3 align-middle first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6',
        numeric && 'num whitespace-nowrap text-right',
        muted ? 'text-slate-400' : 'text-slate-200',
        className,
      )}
      {...rest}
    >
      {children}
    </td>
  );
}

/** Full-width row used for loading / empty / error states inside a table. */
export function TableStateRow({ colSpan, children }: { colSpan: number; children: ReactNode }) {
  return (
    <tr>
      <td colSpan={colSpan} className="px-5 py-2">
        {children}
      </td>
    </tr>
  );
}
