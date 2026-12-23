import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { loadSettings, saveSettings, clearSettings } from '../data/storage.js';
import { resolveAmapCredentials } from '../amap/credentials.js';

const SettingsContext = createContext(null);

const ENV_KEYS = {
  key: import.meta.env.VITE_AMAP_KEY,
  securityCode: import.meta.env.VITE_AMAP_SECURITY_CODE,
};

export function SettingsProvider({ children }) {
  const [saved] = useState(loadSettings);
  // Resolved once per page load. The Amap SDK can only be initialised once per
  // document, so changing keys reloads the page rather than mutating this.
  const [credentials] = useState(() =>
    resolveAmapCredentials({
      saved,
      env: ENV_KEYS,
      deployedKey: __AMAP_KEY__,
      origin: window.location.origin,
    }),
  );
  const [isSettingsOpen, setSettingsOpen] = useState(false);

  /**
   * Saves new credentials and reloads. The reload is required, not lazy:
   * `_AMapSecurityConfig` must be set before the SDK script is injected, and the
   * SDK cannot be re-initialised with a different key in the same document.
   */
  const saveKeys = useCallback(({ key, securityCode }) => {
    saveSettings({ key: key.trim(), securityCode: securityCode.trim() });
    window.location.reload();
  }, []);

  /** 이 브라우저에 저장한 키를 지우고 배포에 넣은 키를 다시 쓴다. */
  const resetKeys = useCallback(() => {
    clearSettings();
    window.location.reload();
  }, []);

  const value = useMemo(
    () => ({
      credentials,
      savedKeys: { key: saved?.key ?? '', securityCode: saved?.securityCode ?? '' },
      isSettingsOpen,
      openSettings: () => setSettingsOpen(true),
      closeSettings: () => setSettingsOpen(false),
      saveKeys,
      resetKeys,
    }),
    [credentials, saved, isSettingsOpen, saveKeys, resetKeys],
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within a SettingsProvider');
  return ctx;
}
