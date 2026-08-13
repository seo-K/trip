import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { loadSettings, saveSettings, clearSettings } from '../data/storage.js';

const SettingsContext = createContext(null);

const ENV_KEY = import.meta.env.VITE_AMAP_KEY ?? '';
const ENV_SECURITY = import.meta.env.VITE_AMAP_SECURITY_CODE ?? '';

/**
 * Resolves the Amap credentials. Precedence: values saved in the in-app Settings
 * screen (localStorage) win over `.env`, so a user can override a build-time key
 * without rebuilding.
 */
function resolveKeys() {
  const stored = loadSettings();
  const key = stored?.key?.trim() || ENV_KEY.trim();
  const securityCode = stored?.securityCode?.trim() || ENV_SECURITY.trim();
  return {
    key,
    securityCode,
    source: stored?.key?.trim() ? 'localStorage' : ENV_KEY.trim() ? 'env' : 'none',
  };
}

export function SettingsProvider({ children }) {
  // Resolved once per page load. The Amap SDK can only be initialised once per
  // document, so changing keys reloads the page rather than mutating this.
  const [resolved] = useState(resolveKeys);
  const [isSettingsOpen, setSettingsOpen] = useState(false);

  const hasKeys = Boolean(resolved.key && resolved.securityCode);

  /**
   * Saves new credentials and reloads. The reload is required, not lazy:
   * `_AMapSecurityConfig` must be set before the SDK script is injected, and the
   * SDK cannot be re-initialised with a different key in the same document.
   */
  const saveKeys = useCallback(({ key, securityCode }) => {
    saveSettings({ key: key.trim(), securityCode: securityCode.trim() });
    window.location.reload();
  }, []);

  /** Drops the localStorage override so `.env` values apply again. */
  const resetKeys = useCallback(() => {
    clearSettings();
    window.location.reload();
  }, []);

  const value = useMemo(
    () => ({
      ...resolved,
      hasKeys,
      envKeyPresent: Boolean(ENV_KEY.trim() && ENV_SECURITY.trim()),
      isSettingsOpen,
      openSettings: () => setSettingsOpen(true),
      closeSettings: () => setSettingsOpen(false),
      saveKeys,
      resetKeys,
    }),
    [resolved, hasKeys, isSettingsOpen, saveKeys, resetKeys],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within a SettingsProvider');
  return ctx;
}
