import { useEffect, useMemo, useRef, useState } from 'react';
import { useSettings } from '../../context/SettingsContext.jsx';
import { useAmapLoader } from '../../amap/useAmapLoader.js';
import { searchPlaces, searchPOI } from '../../amap/geocode.js';
import { useMapControl } from '../../context/MapContext.jsx';
import { searchKnownPlaces } from '../../data/placeSearch.js';
import { debounce } from '../../utils/debounce.js';
import Button from '../ui/Button.jsx';
import styles from './LocationSearchInput.module.css';

const HANGUL = /[가-힣]/;

/**
 * Location picker: type to search known places (Korean names, works offline) and
 * Amap POIs, or click "지도에서 선택" and pick a point on the map
 * (reverse-geocoded into an address).
 *
 * @param {{value: {name, address, lng, lat}, onPick: (loc) => void, cityId?: string, suggestion?: object, canPickOnMap?: boolean}} props
 *   suggestion: 위치를 비워 두면 저장할 때 대신 들어갈 장소
 *   canPickOnMap: 창이 지도를 가려 지도를 누를 수 없는 곳에서는 false
 */
export default function LocationSearchInput({ value, onPick, cityId, suggestion, canPickOnMap = true }) {
  const { credentials } = useSettings();
  // Cheap: the loader is a module-level singleton, so this returns the already
  // resolved SDK rather than loading it a second time.
  const { AMap, status } = useAmapLoader(credentials);
  const { startPick, pickMode, cancelPick } = useMapControl();

  const [query, setQuery] = useState('');
  const [amapFound, setAmapFound] = useState({ query: '', places: [] });
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  const ready = status === 'ready' && AMap;
  const known = useMemo(() => searchKnownPlaces(query, cityId), [query, cityId]);
  // 늦게 도착한 이전 검색 결과는 쓰지 않는다.
  const amapResults = amapFound.query === query ? amapFound.places : [];
  const results = [
    ...known,
    ...amapResults.filter((found) => !known.some((place) => place.nameLocal === found.nameLocal)),
  ];

  // One debounced searcher per AMap instance, cancelled on unmount.
  const runSearch = useRef(null);
  useEffect(() => {
    if (!ready) return undefined;

    const search = debounce(async (keyword) => {
      setSearching(true);
      let found = await searchPlaces(AMap, keyword);
      // AutoComplete misses full place names sometimes; fall back to POI search.
      if (found.length === 0) found = await searchPOI(AMap, keyword);
      setAmapFound({ query: keyword, places: found });
      setSearching(false);
    }, 350);

    runSearch.current = search;
    return () => {
      search.cancel();
      runSearch.current = null;
    };
  }, [AMap, ready]);

  const handleChange = (e) => {
    const next = e.target.value;
    setQuery(next);
    setOpen(true);
    // 고덕은 한국어 지명을 잘 모른다. 준비된 장소가 있으면 엉뚱한 결과를 섞지 않는다.
    if (!next.trim() || (HANGUL.test(next) && searchKnownPlaces(next, cityId).length > 0)) {
      runSearch.current?.cancel();
      setSearching(false);
      return;
    }
    runSearch.current?.(next);
  };

  // Close the dropdown when clicking outside.
  useEffect(() => {
    const onDocClick = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  const choose = (place) => {
    onPick({
      name: place.name,
      placeId: place.placeId,
      nameLocal: place.nameLocal,
      addressLocal: place.addressLocal,
      address: place.address,
      lng: place.lng,
      lat: place.lat,
    });
    setQuery('');
    setOpen(false);
  };

  const handleMapPick = () => {
    if (pickMode) {
      cancelPick();
      return;
    }
    startPick((picked) => {
      if (!picked) return;
      onPick({
        // Keep the name the user already typed, if any.
        name: value.name || picked.name || picked.address,
        address: picked.address,
        lng: picked.lng,
        lat: picked.lat,
      });
    });
  };

  return (
    <div className={styles.wrapper} ref={wrapperRef}>
      <div className={styles.inputRow}>
        <input
          className={styles.input}
          value={query}
          onChange={handleChange}
          onFocus={() => setOpen(true)}
          placeholder="장소 검색 (예: 예원, 外滩)"
          aria-label="장소 검색"
        />
        {canPickOnMap && (
          <Button variant={pickMode ? 'primary' : 'secondary'} onClick={handleMapPick} disabled={!ready}>
            {pickMode ? '선택 중…' : '지도에서 선택'}
          </Button>
        )}
      </div>

      {open && query.trim() && (
        <div className={styles.results}>
          {searching && <p className={styles.status}>검색 중…</p>}
          {!searching && results.length === 0 && (
            <p className={styles.status}>
              {ready
                ? `검색 결과가 없습니다. 중국어 이름으로 찾${canPickOnMap ? '거나 지도에서 직접 선택해 ' : '아 '}보세요.`
                : '저장된 장소에 없습니다. 고덕지도에 연결되면 더 찾을 수 있습니다.'}
            </p>
          )}
          {results.map((place) => (
            <button
              key={place.id}
              type="button"
              className={styles.result}
              onClick={() => choose(place)}
            >
              <span className={styles.resultName}>
                {place.name}
                {place.nameLocal !== place.name && <span lang="zh"> {place.nameLocal}</span>}
              </span>
              {place.address && <span className={styles.resultAddress}>{place.address}</span>}
            </button>
          ))}
        </div>
      )}

      {typeof value.lng === 'number' ? (
        <div className={styles.picked}>
          📍 {value.address || '위치 지정됨'}
          <span className={styles.pickedCoords}>
            {value.lng.toFixed(5)}, {value.lat.toFixed(5)}
          </span>
        </div>
      ) : (
        <p className={styles.disabledHint}>
          {suggestion
            ? `저장하면 ${suggestion.nameLocal} 위치로 지정됩니다.`
            : '위치를 지정하지 않아도 저장되지만, 지도에는 표시되지 않습니다.'}
        </p>
      )}
    </div>
  );
}
