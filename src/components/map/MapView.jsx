import { lazy, Suspense, useCallback, useState } from 'react';
import { useAmapLoader } from '../../amap/useAmapLoader.js';
import { useSettings } from '../../context/SettingsContext.jsx';
import { useTrips } from '../../context/TripContext.jsx';
import { useMapControl } from '../../context/MapContext.jsx';
import { usePlanner } from '../../context/PlannerContext.jsx';
import { CITIES, getCity } from '../../data/cities.js';
import { findOfflineMap } from '../../offline/offlineMaps.js';
import { useOnline } from '../../utils/useOnline.js';
import Button from '../ui/Button.jsx';
import AmapCanvas from './AmapCanvas.jsx';
import MapBoundary from './MapBoundary.jsx';
import styles from './MapView.module.css';

const OfflineCanvas = lazy(() => import('./OfflineCanvas.jsx'));

/** 온라인이면 고덕지도를, 키가 없거나 연결이 안 되면 저장해 둔 오프라인 지도를 보여준다. */
export default function MapView() {
  const { credentials } = useSettings();
  const { activeTrip } = useTrips();
  const { tab, cityId, mapView } = usePlanner();
  const { setActiveSpotId, fitAll, pickMode, cancelPick } = useMapControl();
  const online = useOnline();
  const { AMap, status } = useAmapLoader(credentials);
  const [drawFailed, setDrawFailed] = useState(false);
  const [preferOffline, setPreferOffline] = useState(false);

  const onMarkerClick = useCallback((spotId) => setActiveSpotId(spotId), [setActiveSpotId]);
  const onFail = useCallback(() => setDrawFailed(true), []);

  const amapReady = online && status === 'ready' && !drawFailed;
  const amapLoading = online && status === 'loading';
  // 위치를 고르려면 주소를 찾을 수 있는 고덕지도가 필요하다.
  const showAmap = amapReady && (!preferOffline || pickMode);

  const city = getCity(tab === 'course' ? cityId : activeTrip?.cityId) ?? CITIES[0];
  const center = [city.lng, city.lat];
  const offlineMapId = findOfflineMap(mapView.spots.length > 0 ? mapView.spots : [city]);
  const covered = offlineMapId !== null;

  const canvas = { view: mapView, center, onMarkerClick };

  return (
    <div className={`${styles.wrapper} ${pickMode ? styles.picking : ''}`}>
      <MapBoundary onFail={onFail}>
        {showAmap && <AmapCanvas key={city.id} {...canvas} AMap={AMap} onFail={onFail} />}
      </MapBoundary>

      {!showAmap && amapLoading && (
        <p className={styles.message} role="status">
          지도를 불러오는 중입니다
        </p>
      )}

      {!showAmap && !amapLoading && covered && (
        <Suspense fallback={null}>
          <OfflineCanvas key={offlineMapId} mapId={offlineMapId} {...canvas} />
        </Suspense>
      )}

      {!showAmap && !amapLoading && !covered && (
        <section className={styles.message}>
          <h2 className={styles.messageTitle}>
            {online ? '고덕지도에 연결되지 않았습니다' : '인터넷에 연결되어 있지 않습니다'}
          </h2>
          <p>이 지역은 오프라인 지도가 아직 없습니다. 일정은 그대로 볼 수 있습니다.</p>
          {online && (
            <Button variant="primary" onClick={() => window.location.reload()}>
              다시 연결하기
            </Button>
          )}
        </section>
      )}

      <div className={styles.toolbar}>
        {pickMode ? (
          <p className={styles.pickBanner}>
            지도를 눌러 고르세요
            <button type="button" className={styles.pickCancel} onClick={cancelPick}>
              취소
            </button>
          </p>
        ) : (
          <>
            {mapView.spots.length > 0 && (showAmap || covered) && (
              <button type="button" className={styles.pill} onClick={fitAll}>
                {mapView.showRoute ? '전체 경로 보기' : '전체 장소 보기'}
              </button>
            )}
            {amapReady && (covered || preferOffline) && (
              <button
                type="button"
                className={`${styles.pill} ${styles.optional}`}
                onClick={() => setPreferOffline((value) => !value)}
              >
                {preferOffline ? '고덕지도로 보기' : '오프라인 지도로 보기'}
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
