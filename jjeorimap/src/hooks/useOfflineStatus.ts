import { useEffect, useState } from 'react';
import { registerSW } from 'virtual:pwa-register';

export type OfflineStatus = 'saving' | 'saved' | 'failed';

/** 서비스 워커는 모든 파일을 저장한 뒤에만 활성화되므로, 활성화를 저장 완료로 봅니다. */
export function useOfflineStatus(): OfflineStatus {
  const [status, setStatus] = useState<OfflineStatus>('saving');

  useEffect(() => {
    if (!('serviceWorker' in navigator)) {
      setStatus('failed');
      return;
    }
    let active = true;
    const update = (next: OfflineStatus) => active && setStatus(next);

    registerSW({
      immediate: true,
      onRegisteredSW: (_url, registration) => {
        const worker = registration?.installing;
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'redundant' && !registration?.active) update('failed');
        });
      },
      onRegisterError: () => update('failed'),
    });
    void navigator.serviceWorker.ready.then(() => update('saved'));

    return () => {
      active = false;
    };
  }, []);

  return status;
}
