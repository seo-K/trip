import { useEffect, useMemo, useRef, useState } from 'react';
import { searchPlaces, searchPOI } from '../../amap/geocode.js';
import { useAmapLoader } from '../../amap/useAmapLoader.js';
import { useSettings } from '../../context/SettingsContext.jsx';
import { searchKnownPlaces } from '../../data/placeSearch.js';
import { debounce } from '../../utils/debounce.js';

const HANGUL = /[가-힣]/;

/**
 * 준비된 장소(한국어, 오프라인)와 고덕지도를 함께 검색한다.
 *
 * @returns {{query: string, search: (text: string) => void, results: Array, searching: boolean, ready: boolean}}
 *   ready: 고덕지도에 연결됐는지
 */
export function usePlaceSearch(cityId) {
  const { credentials } = useSettings();
  // Cheap: the loader is a module-level singleton, so this returns the already
  // resolved SDK rather than loading it a second time.
  const { AMap, status } = useAmapLoader(credentials);
  const ready = Boolean(status === 'ready' && AMap);

  const [query, setQuery] = useState('');
  const [amapFound, setAmapFound] = useState({ query: '', places: [] });
  const [searching, setSearching] = useState(false);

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

    const run = debounce(async (keyword) => {
      setSearching(true);
      let found = await searchPlaces(AMap, keyword);
      // AutoComplete misses full place names sometimes; fall back to POI search.
      if (found.length === 0) found = await searchPOI(AMap, keyword);
      setAmapFound({ query: keyword, places: found });
      setSearching(false);
    }, 350);

    runSearch.current = run;
    return () => {
      run.cancel();
      runSearch.current = null;
    };
  }, [AMap, ready]);

  const search = (text) => {
    setQuery(text);
    // 고덕은 한국어 지명을 잘 모른다. 준비된 장소가 있으면 엉뚱한 결과를 섞지 않는다.
    if (!text.trim() || (HANGUL.test(text) && searchKnownPlaces(text, cityId).length > 0)) {
      runSearch.current?.cancel();
      setSearching(false);
      return;
    }
    runSearch.current?.(text);
  };

  return { query, search, results, searching, ready };
}
