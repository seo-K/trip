import { lazy, Suspense } from 'react';
import { useMapProvider } from '../hooks/useMapProvider';
import type { NumberedPlace } from '../types/place';
import { AmapMap } from './AmapMap';

const OfflineMap = lazy(() => import('./OfflineMap'));

const SWITCH_LABEL = {
  loading: '고덕지도 불러오는 중',
  ready: '오프라인 지도로 보기',
  off: '고덕지도로 보기',
} as const;

interface PlaceMapProps {
  items: NumberedPlace[];
  selectedId: string | null;
}

export function PlaceMap({ items, selectedId }: PlaceMapProps) {
  const { canUseAmap, mountAmap, showAmap, phase, onReady, onFail, toggle } = useMapProvider();

  return (
    <>
      {!showAmap && (
        <div className="place-map__layer">
          <Suspense fallback={<p className="place-map__status">지도를 불러오는 중입니다.</p>}>
            <OfflineMap items={items} selectedId={selectedId} />
          </Suspense>
        </div>
      )}
      {mountAmap && (
        <div className={`place-map__layer${showAmap ? '' : ' place-map__layer--pending'}`}>
          <AmapMap items={items} selectedId={selectedId} onReady={onReady} onFail={onFail} />
        </div>
      )}
      {canUseAmap && (
        <button
          className="place-map__switch"
          type="button"
          disabled={phase === 'loading'}
          onClick={toggle}
        >
          {SWITCH_LABEL[phase]}
        </button>
      )}
    </>
  );
}
