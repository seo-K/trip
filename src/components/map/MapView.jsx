import { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import { useAmapLoader } from '../../amap/useAmapLoader.js';
import { useSettings } from '../../context/SettingsContext.jsx';
import { useTrips } from '../../context/TripContext.jsx';
import { useMapControl } from '../../context/MapContext.jsx';
import { usePlanner } from '../../context/PlannerContext.jsx';
import { CITIES, getCity } from '../../data/cities.js';
import { findOfflineMap } from '../../offline/offlineMaps.js';
import { useOnline } from '../../utils/useOnline.js';
import Button from '../ui/Button.jsx';
import ErrorBoundary from '../ui/ErrorBoundary.jsx';
import AmapCanvas from './AmapCanvas.jsx';
import styles from './MapView.module.css';

/** 지도 자리에 보여주는 안내. */
function MapMessage({ title, children }) {
  return (
    <section className={styles.message}>
      <h2 className={styles.messageTitle}>{title}</h2>
      {children}
    </section>
  );
}

const reload = () => window.location.reload();

const OfflineCanvas = lazy(() => import('./OfflineCanvas.jsx'));

/** 온라인이면 고덕지도를, 키가 없거나 연결이 안 되면 저장해 둔 오프라인 지도를 보여준다. */
export default function MapView() {
  const { credentials } = useSettings();
  const { activeTrip } = useTrips();
  const { tab, cityId, mapView } = usePlanner();
  const { setActiveSpotId, fitAll, pickMode, cancelPick } = useMapControl();
  const online = useOnline();
  const { AMap, status, retrying, retry } = useAmapLoader(credentials);
  const [drawFailed, setDrawFailed] = useState(false);
  const [preferOffline, setPreferOffline] = useState(false);

  const onMarkerClick = useCallback((spotId) => setActiveSpotId(spotId), [setActiveSpotId]);
  const onFail = useCallback(() => setDrawFailed(true), []);
  const reconnect = useCallback(() => {
    setDrawFailed(false);
    retry();
  }, [retry]);

  // 연결이 돌아오면 그리다 실패한 고덕지도도 다시 그린다.
  useEffect(() => {
    if (online) setDrawFailed(false);
  }, [online]);


  const amapReady = online && status === 'ready' && !drawFailed;
  const amapLoading = online && status === 'loading';
  const canReconnect = online && Boolean(credentials) && !amapReady && !amapLoading;
  // 위치를 고르려면 주소를 찾을 수 있는 고덕지도가 필요하다.
  const showAmap = amapReady && (!preferOffline || pickMode);

  const city = getCity(tab === 'course' ? cityId : activeTrip?.cityId) ?? CITIES[0];
  const center = [city.lng, city.lat];
  const offlineMapId = findOfflineMap(mapView.spots.length > 0 ? mapView.spots : [city]);
  const covered = offlineMapId !== null;

  const canvas = { view: mapView, center, onMarkerClick };

  return (
    <div className={`${styles.wrapper} ${pickMode ? styles.picking : ''}`}>
      {showAmap && (
        <ErrorBoundary key={city.id} onError={onFail}>
          <AmapCanvas {...canvas} AMap={AMap} onFail={onFail} />
        </ErrorBoundary>
      )}

      {!showAmap && amapLoading && (
        <p className={styles.message} role="status">
          지도를 불러오는 중입니다
        </p>
      )}

      {!showAmap && !amapLoading && covered && (
        <ErrorBoundary
          fallback={
            <MapMessage title="지도를 불러오지 못했습니다">
              <p>일정은 그대로 볼 수 있습니다.</p>
              <Button variant="primary" onClick={reload}>
                다시 시도
              </Button>
            </MapMessage>
          }
        >
          <Suspense fallback={null}>
            <OfflineCanvas key={offlineMapId} mapId={offlineMapId} {...canvas} />
          </Suspense>
        </ErrorBoundary>
      )}

      {!showAmap && !amapLoading && !covered && (
        <MapMessage title={online ? '고덕지도에 연결되지 않았습니다' : '인터넷에 연결되어 있지 않습니다'}>
          <p>이 지역은 오프라인 지도가 아직 없습니다. 일정은 그대로 볼 수 있습니다.</p>
          {canReconnect && (
            <Button variant="primary" onClick={reconnect} disabled={retrying}>
              {retrying ? '연결하는 중' : '다시 연결하기'}
            </Button>
          )}
        </MapMessage>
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
            {canReconnect && covered && (
              <button
                type="button"
                className={`${styles.pill} ${styles.optional}`}
                onClick={reconnect}
                disabled={retrying}
              >
                {retrying ? '연결하는 중' : '고덕지도 다시 연결'}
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
