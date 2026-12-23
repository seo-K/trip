import { useCallback } from 'react';
import { searchPlaces, searchPOI } from '../amap/geocode.js';
import { useAmapLoader } from '../amap/useAmapLoader.js';
import { useSettings } from '../context/SettingsContext.jsx';
import { getCity } from '../data/cities.js';

const HAN = /\p{Script=Han}/u;
/** 이름이 숙소로 끝나는 결과만 쓴다. 숙소 안의 식당이나 주차장이 함께 검색된다. */
const LODGING_NAME = /(?:酒店|饭店|宾馆|旅馆|旅社|客栈|民宿|公寓|青旅|hotel|inn|hostel)\s*(?:[(（].*[)）])?$/i;

/**
 * 예약에서 읽은 중국어 이름과 주소로 고덕지도에서 숙소를 찾는다. 글자를 한두 개 잘못
 * 읽어도 검색이 바른 이름과 위치를 찾아 준다.
 * @returns {(lodging: {nameLocal: string, addressLocal: string}, cityId: string|null) => Promise<object|null>}
 */
export function useLodgingFinder() {
  const { credentials } = useSettings();
  const { AMap, status } = useAmapLoader(credentials);
  const ready = status === 'ready' && AMap;

  return useCallback(
    async ({ nameLocal, addressLocal }, cityId) => {
      if (!ready) return null;
      const cityName = getCity(cityId)?.nameLocal ?? '';
      const keywords = [nameLocal, addressLocal]
        .filter((text) => HAN.test(text))
        .map((text) => (text.includes(cityName) ? text : `${cityName}${text}`));

      for (const keyword of keywords) {
        for (const search of [searchPOI, searchPlaces]) {
          const hit = (await search(AMap, keyword)).find(({ name }) => LODGING_NAME.test(name));
          if (hit) return hit;
        }
      }
      return null;
    },
    [AMap, ready],
  );
}
