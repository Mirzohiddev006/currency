import { forwardRef, useId } from 'react';
import type { ComponentType, InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react';
import { Search } from 'lucide-react';
import { cn } from '../../lib/cn';

type IconType = ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;

const fieldBase =
  'w-full rounded-xl border bg-surface-900 text-sm text-slate-100 placeholder:text-slate-500 transition-colors ' +
  'focus:border-amber-400/70 focus:outline-none focus:ring-2 focus:ring-amber-400/25 focus-visible:outline-none ' +
  'disabled:cursor-not-allowed disabled:opacity-60';

interface FieldProps {
  label: string;
  /** Visually hide the label but keep it for screen readers. */
  hideLabel?: boolean;
  hint?: ReactNode;
  error?: string | null;
  className?: string;
}

function FieldShell({
  id,
  label,
  hideLabel,
  hint,
  error,
  className,
  children,
  hintId,
  errorId,
}: FieldProps & { id: string; hintId: string; errorId: string; children: ReactNode }) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className={cn('text-sm font-medium text-slate-200', hideLabel && 'sr-only')}>
        {label}
      </label>
      {children}
      {hint && !error && (
        <p id={hintId} className="text-xs text-slate-400">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-rose-300">
          {error}
        </p>
      )}
    </div>
  );
}

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'className'>, FieldProps {
  leftIcon?: IconType;
  rightSlot?: ReactNode;
  inputClassName?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { label, hideLabel, hint, error, className, leftIcon: LeftIcon, rightSlot, inputClassName, id, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id || autoId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const describedBy = [error ? errorId : null, hint && !error ? hintId : null].filter(Boolean).join(' ') || undefined;

  return (
    <FieldShell
      id={inputId}
      label={label}
      hideLabel={hideLabel}
      hint={hint}
      error={error}
      className={className}
      hintId={hintId}
      errorId={errorId}
    >
      <div className="relative">
        {LeftIcon && (
          <LeftIcon
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
        )}
        <input
          ref={ref}
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={cn(
            fieldBase,
            'h-10 px-3.5',
            LeftIcon && 'pl-10',
            !!rightSlot && 'pr-11',
            error ? 'border-rose-500/60' : 'border-surface-700 hover:border-surface-600',
            inputClassName,
          )}
          {...rest}
        />
        {rightSlot && <div className="absolute right-1 top-1/2 -translate-y-1/2">{rightSlot}</div>}
      </div>
    </FieldShell>
  );
});

export interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'>, FieldProps {
  textareaClassName?: string;
  /** Rendered under the field, right-aligned (e.g. a character counter). */
  counter?: ReactNode;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { label, hideLabel, hint, error, className, textareaClassName, counter, id, ...rest },
  ref,
) {
  const autoId = useId();
  const inputId = id || autoId;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;
  const describedBy = [error ? errorId : null, hint && !error ? hintId : null].filter(Boolean).join(' ') || undefined;

  return (
    <FieldShell
      id={inputId}
      label={label}
      hideLabel={hideLabel}
      hint={hint}
      error={error}
      className={className}
      hintId={hintId}
      errorId={errorId}
    >
      <textarea
        ref={ref}
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        className={cn(
          fieldBase,
          'min-h-[8rem] resize-y px-3.5 py-3 leading-6',
          error ? 'border-rose-500/60' : 'border-surface-700 hover:border-surface-600',
          textareaClassName,
        )}
        {...rest}
      />
      {counter && <div className="-mt-0.5 text-right text-xs text-slate-400">{counter}</div>}
    </FieldShell>
  );
});

export interface SearchInputProps extends Omit<InputProps, 'leftIcon' | 'type'> {}

/** Search field with an icon; label is visually hidden by default. */
export const SearchInput = forwardRef<HTMLInputElement, SearchInputProps>(function SearchInput(
  { hideLabel = true, ...rest },
  ref,
) {
  return <Input ref={ref} type="search" leftIcon={Search} hideLabel={hideLabel} autoComplete="off" {...rest} />;
});
