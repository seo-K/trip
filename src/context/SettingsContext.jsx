import { createContext, useContext, useState } from 'react';
import { loadSettings } from '../data/storage.js';
import { resolveAmapCredentials } from '../amap/credentials.js';

const SettingsContext = createContext(null);

const ENV_KEYS = {
  key: import.meta.env.VITE_AMAP_KEY,
  securityCode: import.meta.env.VITE_AMAP_SECURITY_CODE,
};

export function SettingsProvider({ children }) {
  // Resolved once per page load: the Amap SDK can only be initialised once per document.
  const [value] = useState(() => ({
    credentials: resolveAmapCredentials({
      saved: loadSettings(),
      env: ENV_KEYS,
      deployedKey: __AMAP_KEY__,
      origin: window.location.origin,
    }),
  }));

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within a SettingsProvider');
  return ctx;
}
