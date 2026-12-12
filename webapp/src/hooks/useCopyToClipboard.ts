import { useCallback, useEffect, useRef, useState } from 'react';

/** Copies text to the clipboard and exposes a short-lived "copied" flag for feedback. */
export function useCopyToClipboard(resetMs = 2000) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | null>(null);
  const isSupported = typeof navigator !== 'undefined' && !!navigator.clipboard?.writeText;

  const copy = useCallback(
    async (text: string) => {
      if (!isSupported) return false;
      try {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        if (timer.current !== null) window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setCopied(false), resetMs);
        return true;
      } catch {
        return false;
      }
    },
    [isSupported, resetMs],
  );

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  return { copy, copied, isSupported };
}
