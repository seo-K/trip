import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useAmapLoader } from '../../amap/useAmapLoader.js';
import { useMapInstance } from '../../amap/useMapInstance.js';
import { useMarkersAndPolyline } from '../../amap/useMarkersAndPolyline.js';
import { reverseGeocode } from '../../amap/geocode.js';
import { dayColor } from '../../amap/markerContent.js';
import { useSettings } from '../../context/SettingsContext.jsx';
import { useTrips } from '../../context/TripContext.jsx';
import { useMapControl } from '../../context/MapContext.jsx';
import { dayTitle } from '../../data/models.js';
import Button from '../ui/Button.jsx';
import styles from './MapView.module.css';

export default function MapView() {
  const containerRef = useRef(null);
  const { key, securityCode, hasKeys, openSettings } = useSettings();
  const { activeTrip, orderedSpots } = useTrips();
  const { registerHandles, setActiveSpotId, activeSpotId, pickMode, cancelPick, resolvePick } =
    useMapControl();

  const { AMap, status, error } = useAmapLoader(key, securityCode);
  const map = useMapInstance(containerRef, AMap);

  const onMarkerClick = useCallback((spot) => setActiveSpotId(spot.id), [setActiveSpotId]);

  const { focusSpot, fitAll } = useMarkersAndPolyline(map, AMap, orderedSpots, {
    activeSpotId,
    onMarkerClick,
  });

  // Publish the imperative handles so the sidebar can drive the map.
  useEffect(() => {
    registerHandles({ focusSpot, fitAll });
  }, [registerHandles, focusSpot, fitAll]);

  /* Pick-on-map: one click resolves to coordinates + a reverse-geocoded address. */
  useEffect(() => {
    if (!map || !AMap || !pickMode) return undefined;

    const handleClick = async (e) => {
      const lng = e.lnglat.getLng();
      const lat = e.lnglat.getLat();
      const geo = await reverseGeocode(AMap, lng, lat);
      resolvePick({ lng, lat, address: geo?.address ?? '', name: geo?.name ?? '' });
    };

    map.on('click', handleClick);
    return () => map.off('click', handleClick);
  }, [map, AMap, pickMode, resolvePick]);

  // Days that actually have mapped spots — the legend only shows those.
  const legendDays = useMemo(() => {
    if (!activeTrip) return [];
    const withSpots = new Set(orderedSpots.map((s) => s.dayId));
    return activeTrip.days
      .filter((d) => withSpots.has(d.id))
      .sort((a, b) => a.dayIndex - b.dayIndex);
  }, [activeTrip, orderedSpots]);

  return (
    <div className={`${styles.wrapper} ${pickMode ? styles.picking : ''}`}>
      <div ref={containerRef} className={styles.canvas} />

      {status === 'ready' && (
        <>
          <div className={styles.toolbar}>
            {pickMode ? (
              <div className={styles.pickBanner}>
                지도를 클릭해 위치를 선택하세요
                <button type="button" className={styles.pickCancel} onClick={cancelPick}>
                  취소
                </button>
              </div>
            ) : (
              orderedSpots.length > 0 && (
                <button type="button" className={styles.fitButton} onClick={fitAll}>
                  전체 경로 보기
                </button>
              )
            )}
          </div>

          {legendDays.length > 0 && (
            <div className={styles.legend}>
              {legendDays.map((day) => (
                <div key={day.id} className={styles.legendRow}>
                  <span
                    className={styles.legendDot}
                    style={{ background: dayColor(day.dayIndex) }}
                  />
                  {dayTitle(day)}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {status === 'idle' && (
        <div className={styles.overlay}>
          <div className={styles.overlayCard}>
            <h2 className={styles.overlayTitle}>지도 키가 필요합니다</h2>
            <p className={styles.overlayText}>
              Amap API 키를 입력하면 지도가 표시됩니다. 키 없이도 왼쪽에서 일정은 계속 기록할 수
              있습니다.
            </p>
            <Button variant="primary" onClick={openSettings}>
              키 설정하기
            </Button>
          </div>
        </div>
      )}

      {status === 'loading' && (
        <div className={styles.overlay}>
          <div className={styles.overlayCard}>
            <div className={styles.spinner} />
            <p className={styles.overlayText}>지도를 불러오는 중…</p>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div className={styles.overlay}>
          <div className={styles.overlayCard}>
            <h2 className={styles.overlayTitle}>지도를 불러오지 못했습니다</h2>
            <p className={styles.overlayText}>
              API 키 또는 보안 키가 올바른지, 그리고 키의 서비스 플랫폼이 Web端(JS API)으로
              설정되어 있는지 확인해 주세요.
            </p>
            {error?.message && <p className={styles.errorDetail}>{String(error.message)}</p>}
            <Button variant="primary" onClick={openSettings}>
              키 다시 입력하기
            </Button>
          </div>
        </div>
      )}

      {status === 'ready' && hasKeys && orderedSpots.length === 0 && (
        <div className={styles.legend} style={{ left: 'var(--space-4)', right: 'auto' }}>
          왼쪽에서 장소를 추가하면 경로가 그려집니다
        </div>
      )}
    </div>
  );
}
