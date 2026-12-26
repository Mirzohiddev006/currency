import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, ComponentType, ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

type IconType = ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  /** Icon rendered before the label. Spins while `loading` if `spinIcon` is set. */
  icon?: IconType;
  spinIcon?: boolean;
  fullWidth?: boolean;
  children?: ReactNode;
}

const variants: Record<ButtonVariant, string> = {
  primary:
    'bg-amber-400 text-surface-950 hover:bg-amber-300 active:bg-amber-500 shadow-[0_8px_24px_-12px_rgba(251,191,36,0.6)]',
  secondary:
    'bg-surface-800 text-slate-100 border border-surface-700 hover:bg-surface-750 hover:border-surface-600',
  outline:
    'bg-transparent text-slate-200 border border-surface-700 hover:bg-surface-800/70 hover:text-white',
  ghost: 'bg-transparent text-slate-300 hover:bg-surface-800/70 hover:text-white',
  danger:
    'bg-rose-500/10 text-rose-300 border border-rose-500/25 hover:bg-rose-500/20 hover:text-rose-200',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-xl',
  lg: 'h-12 px-5 text-base gap-2.5 rounded-xl',
};

const iconSizes: Record<ButtonSize, string> = {
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'secondary',
    size = 'md',
    loading = false,
    icon: Icon,
    spinIcon = false,
    fullWidth = false,
    className,
    children,
    disabled,
    type = 'button',
    ...rest
  },
  ref,
) {
  const showSpinner = loading && !spinIcon;

  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex select-none items-center justify-center whitespace-nowrap font-semibold transition-colors duration-150',
        'disabled:cursor-not-allowed disabled:opacity-50',
        variants[variant],
        sizes[size],
        fullWidth && 'w-full',
        className,
      )}
      {...rest}
    >
      {showSpinner ? (
        <Loader2 className={cn(iconSizes[size], 'animate-spin')} aria-hidden="true" />
      ) : Icon ? (
        <Icon className={cn(iconSizes[size], 'flex-shrink-0', loading && spinIcon && 'animate-spin')} aria-hidden="true" />
      ) : null}
      {children}
    </button>
  );
});

export interface IconButtonProps extends Omit<ButtonProps, 'children' | 'icon'> {
  icon: IconType;
  /** Required: icon-only buttons need an accessible name. */
  label: string;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { icon: Icon, label, size = 'md', variant = 'ghost', className, loading, spinIcon = true, ...rest },
  ref,
) {
  const square: Record<ButtonSize, string> = { sm: 'h-8 w-8 px-0', md: 'h-10 w-10 px-0', lg: 'h-12 w-12 px-0' };
  return (
    <Button
      ref={ref}
      variant={variant}
      size={size}
      aria-label={label}
      title={label}
      loading={loading}
      className={cn(square[size], className)}
      {...rest}
    >
      <Icon className={cn(iconSizes[size], loading && spinIcon && 'animate-spin')} aria-hidden="true" />
    </Button>
  );
});
