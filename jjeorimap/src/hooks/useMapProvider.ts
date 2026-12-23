import { useCallback, useEffect, useState } from 'react';
import { hasAmapKey } from '../lib/loadAmap';
import { useOnline } from './useOnline';

type AmapPhase = 'loading' | 'ready' | 'off';

/** 온라인이고 고덕 키가 있으면 고덕지도를, 아니면 저장된 오프라인 지도를 고릅니다. */
export function useMapProvider() {
  const online = useOnline();
  const canUseAmap = hasAmapKey && online;
  const [phase, setPhase] = useState<AmapPhase>('loading');

  // 연결이 끊기면 처음 상태로 되돌려, 다시 연결됐을 때 고덕지도를 새로 준비합니다.
  useEffect(() => {
    if (!canUseAmap) setPhase('loading');
  }, [canUseAmap]);

  const onReady = useCallback(() => setPhase('ready'), []);
  const onFail = useCallback(() => setPhase('off'), []);
  const toggle = useCallback(() => setPhase((now) => (now === 'off' ? 'loading' : 'off')), []);

  return {
    canUseAmap,
    mountAmap: canUseAmap && phase !== 'off',
    showAmap: canUseAmap && phase === 'ready',
    phase,
    onReady,
    onFail,
    toggle,
  };
}
