import type { ReactNode } from 'react';
import { cn } from '../../lib/cn';

interface Props {
  title: ReactNode;
  description?: ReactNode;
  eyebrow?: ReactNode;
  actions?: ReactNode;
  className?: string;
  children?: ReactNode;
}

export default function PageHeader({ title, description, eyebrow, actions, className, children }: Props) {
  return (
    <header className={cn('flex flex-col gap-4', className)}>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0 max-w-3xl">
          {eyebrow && <div className="mb-2">{eyebrow}</div>}
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">{title}</h1>
          {description && <div className="mt-1.5 text-sm leading-6 text-slate-400 sm:text-[15px]">{description}</div>}
        </div>
        {actions && <div className="flex flex-shrink-0 flex-wrap items-center gap-2 md:justify-end">{actions}</div>}
      </div>
      {children}
    </header>
  );
}

/** Standard page container: consistent padding, max width and vertical rhythm. */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn('mx-auto w-full max-w-[1440px] animate-slide-up space-y-6 px-4 py-6 sm:px-6 lg:px-8 lg:py-8', className)}>
      {children}
    </div>
  );
}
