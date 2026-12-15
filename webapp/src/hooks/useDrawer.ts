import { useState, useCallback, useEffect, useRef } from 'react';

const CLOSE_ANIMATION_MS = 300;

/**
 * Drawer open/close state + selected currency.
 * Keyboard (Esc), focus trap and scroll lock live in the Drawer component itself.
 */
export function useDrawer() {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState<string | null>(null);
  const clearTimer = useRef<number | null>(null);

  const cancelPendingClear = () => {
    if (clearTimer.current !== null) {
      window.clearTimeout(clearTimer.current);
      clearTimer.current = null;
    }
  };

  const open = useCallback((currency: string) => {
    // Re-opening within the close animation must not wipe the new selection.
    cancelPendingClear();
    setSelectedCurrency(currency);
    setIsOpen(true);
  }, []);

  const close = useCallback(() => {
    setIsOpen(false);
    cancelPendingClear();
    clearTimer.current = window.setTimeout(() => {
      setSelectedCurrency(null);
      clearTimer.current = null;
    }, CLOSE_ANIMATION_MS);
  }, []);

  useEffect(() => cancelPendingClear, []);

  return { isOpen, selectedCurrency, open, close };
}
