import { useEffect, useRef, useState } from 'react';
import { useSettings } from '../../context/SettingsContext.jsx';
import { useAmapLoader } from '../../amap/useAmapLoader.js';
import { searchPlaces, searchPOI } from '../../amap/geocode.js';
import { useMapControl } from '../../context/MapContext.jsx';
import { debounce } from '../../utils/debounce.js';
import Button from '../ui/Button.jsx';
import styles from './LocationSearchInput.module.css';

/**
 * Location picker: type to search Amap POIs, or click "지도에서 선택" and pick a
 * point on the map (reverse-geocoded into an address).
 *
 * @param {{value: {name, address, lng, lat}, onPick: (loc) => void}} props
 */
export default function LocationSearchInput({ value, onPick }) {
  const { credentials } = useSettings();
  // Cheap: the loader is a module-level singleton, so this returns the already
  // resolved SDK rather than loading it a second time.
  const { AMap, status } = useAmapLoader(credentials);
  const { startPick, pickMode, cancelPick } = useMapControl();

  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

  const ready = status === 'ready' && AMap;

  // One debounced searcher per AMap instance, cancelled on unmount.
  const runSearch = useRef(null);
  useEffect(() => {
    if (!ready) return undefined;

    const search = debounce(async (keyword) => {
      setSearching(true);
      let found = await searchPlaces(AMap, keyword);
      // AutoComplete misses full place names sometimes; fall back to POI search.
      if (found.length === 0) found = await searchPOI(AMap, keyword);
      setResults(found);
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
    if (!next.trim()) {
      setResults([]);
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
      nameLocal: place.nameLocal,
      addressLocal: place.addressLocal,
      address: place.address,
      lng: place.lng,
      lat: place.lat,
    });
    setQuery('');
    setResults([]);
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
          placeholder={ready ? '장소 검색 (예: 外滩)' : '고덕지도에 연결되면 검색할 수 있습니다'}
          disabled={!ready}
          aria-label="장소 검색"
        />
        <Button variant={pickMode ? 'primary' : 'secondary'} onClick={handleMapPick} disabled={!ready}>
          {pickMode ? '선택 중…' : '지도에서 선택'}
        </Button>
      </div>

      {open && query.trim() && (
        <div className={styles.results}>
          {searching && <p className={styles.status}>검색 중…</p>}
          {!searching && results.length === 0 && (
            <p className={styles.status}>검색 결과가 없습니다. 지도에서 직접 선택해 보세요.</p>
          )}
          {!searching &&
            results.map((place) => (
              <button
                key={place.id}
                type="button"
                className={styles.result}
                onClick={() => choose(place)}
              >
                <span className={styles.resultName}>{place.name}</span>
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
          위치를 지정하지 않아도 저장되지만, 지도에는 표시되지 않습니다.
        </p>
      )}
    </div>
  );
}
