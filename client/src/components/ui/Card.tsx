import { forwardRef } from 'react';
import type { HTMLAttributes, ReactNode } from 'react';
import { cn } from '../../lib/cn';

export interface CardProps extends HTMLAttributes<HTMLElement> {
  as?: 'div' | 'section' | 'article';
  padded?: boolean;
}

export const Card = forwardRef<HTMLElement, CardProps>(function Card(
  { as: Tag = 'section', padded = false, className, children, ...rest },
  ref,
) {
  return (
    <Tag
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ref={ref as any}
      className={cn(
        'rounded-2xl border border-surface-800 bg-surface-900/80 shadow-card backdrop-blur-[2px]',
        padded && 'p-5 sm:p-6',
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
});

export interface CardHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  eyebrow?: ReactNode;
  actions?: ReactNode;
  /** id for the heading so the card can be `aria-labelledby` it. */
  titleId?: string;
  as?: 'h2' | 'h3';
  className?: string;
}

export function CardHeader({ title, description, eyebrow, actions, titleId, as: Heading = 'h2', className }: CardHeaderProps) {
  return (
    <div
      className={cn(
        'flex flex-col gap-3 border-b border-surface-800 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6',
        className,
      )}
    >
      <div className="min-w-0">
        {eyebrow && <div className="mb-1.5">{eyebrow}</div>}
        <Heading id={titleId} className="font-display text-base font-semibold text-slate-50 sm:text-lg">
          {title}
        </Heading>
        {description && <p className="mt-0.5 text-sm text-slate-400">{description}</p>}
      </div>
      {actions && <div className="flex flex-shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function CardBody({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cn('px-5 py-5 sm:px-6', className)}>{children}</div>;
}
