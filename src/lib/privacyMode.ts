'use client';

import { useCallback, useEffect, useState } from 'react';

const PRIVACY_STORAGE_KEY = 'moneta_show_balance';
const PRIVACY_EVENT = 'moneta:privacy-change';

/**
 * Global balance visibility hook backed by localStorage and cross-component events.
 * Defaults to false (hidden) so balances stay private in public places.
 */
export function usePrivacyMode(): [boolean, () => void] {
  const [showBalance, setShowBalance] = useState(false);

  useEffect(() => {
    const syncFromStorage = () => {
      try {
        setShowBalance(localStorage.getItem(PRIVACY_STORAGE_KEY) === 'true');
      } catch {
        setShowBalance(false);
      }
    };

    syncFromStorage();

    const handleCustom = (e: Event) => {
      const detail = (e as CustomEvent<boolean>).detail;
      if (typeof detail === 'boolean') {
        setShowBalance(detail);
      } else {
        syncFromStorage();
      }
    };

    window.addEventListener('storage', syncFromStorage);
    window.addEventListener(PRIVACY_EVENT, handleCustom);
    return () => {
      window.removeEventListener('storage', syncFromStorage);
      window.removeEventListener(PRIVACY_EVENT, handleCustom);
    };
  }, []);

  const toggleBalance = useCallback(() => {
    const next = !showBalance;
    try {
      localStorage.setItem(PRIVACY_STORAGE_KEY, String(next));
    } catch {
      // Ignore storage write failure
    }
    setShowBalance(next);
    window.dispatchEvent(new CustomEvent<boolean>(PRIVACY_EVENT, { detail: next }));
  }, [showBalance]);

  return [showBalance, toggleBalance];
}
