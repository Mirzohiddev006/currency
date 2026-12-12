import { useRef } from 'react';
import { Search, X } from 'lucide-react';

interface CurrencySearchProps {
  value: string;
  onChange: (value: string) => void;
}

/** Client-side filter over the already-loaded currency list. */
export function CurrencySearch({ value, onChange }: CurrencySearchProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <div className="relative w-full sm:max-w-xs">
      <label htmlFor="currency-search" className="sr-only">
        Valyuta qidirish
      </label>
      <Search
        className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
        aria-hidden="true"
      />
      <input
        ref={inputRef}
        id="currency-search"
        type="search"
        inputMode="search"
        autoComplete="off"
        spellCheck={false}
        placeholder="Kod yoki nom bo'yicha qidirish"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && value) {
            e.preventDefault();
            onChange('');
          }
        }}
        className="input pl-10 pr-10 [&::-webkit-search-cancel-button]:hidden"
      />
      {value && (
        <button
          type="button"
          onClick={() => {
            onChange('');
            inputRef.current?.focus();
          }}
          aria-label="Qidiruvni tozalash"
          className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

const APOSTROPHES = /[‘’ʻʼ`´]/g;

export function normalizeQuery(value: string): string {
  return value.toLocaleLowerCase('uz').replace(APOSTROPHES, "'").trim();
}
