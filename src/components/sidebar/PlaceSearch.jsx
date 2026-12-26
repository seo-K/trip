import { useState } from 'react';
import { distanceKm, formatDistance } from '../../data/geo.js';
import { hasCoords } from '../../data/models.js';
import { PLACE_KINDS, placeToSpot, placesInCity } from '../../data/places.js';
import { placeIdsIn } from '../../data/tripPlaces.js';
import { usePlaceSearch } from './usePlaceSearch.js';
import styles from './SpotEditor.module.css';

/** 아직 담지 않은 이 도시의 추천 장소를 종류별로 나눈다. 앞 장소에서 가까운 곳이 먼저다. */
function suggestPlaces(trip, from) {
  const saved = placeIdsIn(trip);
  const places = placesInCity(trip.cityId).filter((place) => !saved.has(place.id));
  if (from) places.sort((a, b) => distanceKm(from, a) - distanceKm(from, b));
  return PLACE_KINDS.map(({ id, label }) => ({
    id,
    label,
    places: places
      .filter(({ kind }) => kind === id)
      .map((place) => ({ ...placeToSpot(place), id: place.id })),
  })).filter((group) => group.places.length > 0);
}

/** 추천 장소의 종류를 고르는 버튼. */
function KindTabs({ groups, picked, onPick }) {
  return (
    <div className={styles.kinds} role="group" aria-label="추천 장소 종류">
      {groups.map(({ id, label }) => (
        <button
          key={id}
          type="button"
          className={styles.kind}
          aria-pressed={id === picked.id}
          onClick={() => onPick(id)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/**
 * 장소 찾기. 누르면 바로 고른다. 검색어가 없으면 추천 장소를 보여준다.
 *
 * @param {{trip: object, from?: object|null, onPick: (place: object) => void, onPickOnMap: () => void, onUseName?: (name: string) => void}} props
 *   from: 거리를 잴 앞 장소
 *   onUseName: 찾는 곳이 없을 때 이름만 적어 넣는다
 */
export default function PlaceSearch({ trip, from, onPick, onPickOnMap, onUseName }) {
  const { query, search, results, searching, ready } = usePlaceSearch(trip.cityId);
  const typed = query.trim();
  const [kind, setKind] = useState(null);
  const groups = suggestPlaces(trip, from);
  const group = groups.find(({ id }) => id === kind) ?? groups[0];
  const places = typed ? results : (group?.places ?? []);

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

      {!typed && group && <KindTabs groups={groups} picked={group} onPick={setKind} />}
      {from && places.length > 0 && (
        <p className={styles.from}>{from.name || '앞 장소'}에서 잰 직선거리입니다</p>
      )}
      <ul className={styles.results}>
        {places.map((place) => (
          <li key={place.id}>
            <button type="button" className={styles.result} onClick={() => pick(place)}>
              <span className={styles.resultText}>
                <strong>{place.name}</strong>
                <span lang="zh-CN">
                  {place.nameLocal !== place.name ? place.nameLocal : place.address}
                </span>
              </span>
              {from && hasCoords(place) && (
                <span className={styles.distance}>{formatDistance(from, place)}</span>
              )}
            </button>
          </li>
        ))}
        {canUseName && (
          <li>
            <button type="button" className={styles.result} onClick={() => onUseName(typed)}>
              <span className={styles.resultText}>
                <strong>&quot;{typed}&quot; 이름만 넣기</strong>
                <span>위치는 나중에 지정할 수 있습니다</span>
              </span>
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
