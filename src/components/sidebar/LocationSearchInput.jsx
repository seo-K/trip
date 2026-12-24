import { useEffect, useRef, useState } from 'react';
import { usePlaceSearch } from './usePlaceSearch.js';
import styles from './LocationSearchInput.module.css';

/**
 * 숙소 위치를 찾는 입력칸. 결과를 고르면 onPick으로 알린다.
 *
 * @param {{value: {name, address, lng, lat}, onPick: (loc) => void, cityId?: string}} props
 */
export default function LocationSearchInput({ value, onPick, cityId }) {
  const { query, search, results, searching, ready } = usePlaceSearch(cityId);
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef(null);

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
    search('');
    setOpen(false);
  };

  return (
    <div className={styles.wrapper} ref={wrapperRef}>
      <div className={styles.inputRow}>
        <input
          className={styles.input}
          value={query}
          onChange={(event) => {
            search(event.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="장소 검색 (예: 예원, 外滩)"
          aria-label="장소 검색"
        />
      </div>

      {open && query.trim() && (
        <div className={styles.results}>
          {searching && <p className={styles.status}>검색 중…</p>}
          {!searching && results.length === 0 && (
            <p className={styles.status}>
              {ready
                ? '검색 결과가 없습니다. 중국어 이름으로 찾아보세요.'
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
        <p className={styles.picked}>{value.address || '위치 지정됨'}</p>
      ) : (
        <p className={styles.disabledHint}>위치를 지정하지 않으면 지도에는 나오지 않습니다.</p>
      )}
    </div>
  );
}
