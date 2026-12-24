import { placeToSpot, placesInCity } from '../../data/places.js';
import { placeIdsIn } from '../../data/tripPlaces.js';
import { usePlaceSearch } from './usePlaceSearch.js';
import styles from './SpotEditor.module.css';

/** 아직 담지 않은 이 도시의 추천 장소. */
function suggestPlaces(trip) {
  const saved = placeIdsIn(trip);
  return placesInCity(trip.cityId)
    .filter((place) => !saved.has(place.id))
    .map((place) => ({ ...placeToSpot(place), id: place.id }));
}

/**
 * 장소 찾기. 누르면 바로 고른다. 검색어가 없으면 추천 장소를 보여준다.
 *
 * @param {{trip: object, onPick: (place: object) => void, onPickOnMap: () => void, onUseName?: (name: string) => void}} props
 *   onUseName: 찾는 곳이 없을 때 이름만 적어 넣는다
 */
export default function PlaceSearch({ trip, onPick, onPickOnMap, onUseName }) {
  const { query, search, results, searching, ready } = usePlaceSearch(trip.cityId);
  const typed = query.trim();
  const places = typed ? results : suggestPlaces(trip);

  const canUseName =
    onUseName && typed && !searching && !results.some((place) => place.name === typed);

  // id는 목록에서만 쓴다. 일정에 담길 때는 새 id가 붙어야 한다.
  const pick = ({ id: _id, ...place }) => onPick(place);

  return (
    <>
      <div className={styles.searchBar}>
        <input
          type="search"
          className={styles.input}
          value={query}
          onChange={(event) => search(event.target.value)}
          placeholder="장소 검색"
          aria-label="장소 검색"
          enterKeyHint="search"
        />
        {ready && (
          <button type="button" className={styles.mapButton} onClick={onPickOnMap}>
            지도에서 고르기
          </button>
        )}
      </div>

      {!typed && places.length > 0 && <h3 className={styles.listTitle}>추천 장소</h3>}
      <ul className={styles.results}>
        {places.map((place) => (
          <li key={place.id}>
            <button type="button" className={styles.result} onClick={() => pick(place)}>
              <strong>{place.name}</strong>
              <span lang="zh-CN">
                {place.nameLocal !== place.name ? place.nameLocal : place.address}
              </span>
            </button>
          </li>
        ))}
        {canUseName && (
          <li>
            <button type="button" className={styles.result} onClick={() => onUseName(typed)}>
              <strong>&quot;{typed}&quot; 이름만 넣기</strong>
              <span>위치는 나중에 지정할 수 있습니다</span>
            </button>
          </li>
        )}
      </ul>
      {typed && searching && (
        <p className={styles.status} role="status">
          찾는 중
        </p>
      )}
      {typed && !searching && results.length === 0 && (
        <p className={styles.status}>
          {ready
            ? '찾는 곳이 없습니다. 중국어 이름으로 찾아보세요.'
            : '인터넷에 연결되면 더 찾을 수 있습니다.'}
        </p>
      )}
    </>
  );
}
