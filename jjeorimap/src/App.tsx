import { useEffect, useMemo, useState } from 'react';
import { CategoryFilter, type CategoryValue } from './components/CategoryFilter';
import { OfflineStatus } from './components/OfflineStatus';
import { PlaceDetail } from './components/PlaceDetail';
import { PlaceList } from './components/PlaceList';
import { PlaceMap } from './components/PlaceMap';
import { shanghai as city } from './data/shanghai';
import { useHashPlaceId } from './hooks/useHashPlaceId';

const numberedPlaces = city.places.map((place, index) => ({ place, number: index + 1 }));

export function App() {
  const [category, setCategory] = useState<CategoryValue>('all');
  const placeId = useHashPlaceId();
  const selected = city.places.find((place) => place.id === placeId);

  const items = useMemo(
    () => numberedPlaces.filter(({ place }) => category === 'all' || place.category === category),
    [category],
  );
  // 다른 분류의 장소를 링크로 바로 열어도 지도에 핀이 보이게 합니다.
  const mapItems = selected && !items.some(({ place }) => place === selected) ? numberedPlaces : items;

  useEffect(() => {
    document.title = selected ? `${selected.name} | 쩌리맵` : `${city.name} | 쩌리맵`;
  }, [selected]);

  return (
    <div className="app">
      <header className="app__header">
        <h1 className="app__title">
          {city.name} <span lang="zh-CN">{city.nameZh}</span>
        </h1>
        <OfflineStatus />
      </header>

      <section className="place-map" aria-label={`${city.name} 지도`}>
        <PlaceMap items={mapItems} selectedId={selected?.id ?? null} />
      </section>

      <main className="app__panel">
        {selected ? (
          <PlaceDetail key={selected.id} place={selected} />
        ) : (
          <>
            <CategoryFilter value={category} onChange={setCategory} />
            <PlaceList items={items} />
            <p className="app__notice">
              출발 전에 홈 화면에 추가하고 한 번 열어 두면 중국에서 인터넷 없이도 볼 수 있습니다.
            </p>
          </>
        )}
      </main>
    </div>
  );
}
