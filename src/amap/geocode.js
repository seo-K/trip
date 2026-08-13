/**
 * Promise wrappers around Amap's callback-style search services. Each service is
 * instantiated lazily and cached, since constructing them is not free.
 */

let autoCompleteInstance = null;
let geocoderInstance = null;
let placeSearchInstance = null;

function getAutoComplete(AMap) {
  if (!autoCompleteInstance) {
    autoCompleteInstance = new AMap.AutoComplete({ city: '全国' });
  }
  return autoCompleteInstance;
}

function getGeocoder(AMap) {
  if (!geocoderInstance) {
    geocoderInstance = new AMap.Geocoder({ radius: 500 });
  }
  return geocoderInstance;
}

function getPlaceSearch(AMap) {
  if (!placeSearchInstance) {
    placeSearchInstance = new AMap.PlaceSearch({ pageSize: 10, pageIndex: 1 });
  }
  return placeSearchInstance;
}

/**
 * Search-as-you-type suggestions. AutoComplete tips sometimes lack coordinates
 * (they can be districts rather than POIs); those are filtered out so every
 * suggestion the user picks is mappable.
 *
 * @returns {Promise<Array<{id, name, address, lng, lat}>>}
 */
export function searchPlaces(AMap, keyword) {
  if (!AMap || !keyword?.trim()) return Promise.resolve([]);

  return new Promise((resolve) => {
    getAutoComplete(AMap).search(keyword.trim(), (status, result) => {
      if (status !== 'complete' || !result?.tips) {
        resolve([]);
        return;
      }
      const tips = result.tips
        .filter((tip) => tip.location?.lng != null)
        .map((tip, i) => ({
          id: tip.id || `${tip.name}-${i}`,
          name: tip.name,
          address: [tip.district, tip.address].filter(Boolean).join(' ').trim(),
          lng: tip.location.lng,
          lat: tip.location.lat,
        }));
      resolve(tips);
    });
  });
}

/**
 * Full POI search — used as a fallback when AutoComplete returns nothing usable
 * (e.g. the user typed a full place name rather than a prefix).
 */
export function searchPOI(AMap, keyword) {
  if (!AMap || !keyword?.trim()) return Promise.resolve([]);

  return new Promise((resolve) => {
    getPlaceSearch(AMap).search(keyword.trim(), (status, result) => {
      if (status !== 'complete' || !result?.poiList?.pois) {
        resolve([]);
        return;
      }
      resolve(
        result.poiList.pois
          .filter((poi) => poi.location?.lng != null)
          .map((poi) => ({
            id: poi.id,
            name: poi.name,
            address: [poi.pname, poi.cityname, poi.adname, poi.address]
              .filter(Boolean)
              .join(' ')
              .trim(),
            lng: poi.location.lng,
            lat: poi.location.lat,
          })),
      );
    });
  });
}

/**
 * Reverse geocode a clicked point into an address.
 * @returns {Promise<{address: string, name: string}|null>}
 */
export function reverseGeocode(AMap, lng, lat) {
  if (!AMap) return Promise.resolve(null);

  return new Promise((resolve) => {
    getGeocoder(AMap).getAddress([lng, lat], (status, result) => {
      if (status !== 'complete' || !result?.regeocode) {
        resolve(null);
        return;
      }
      const regeo = result.regeocode;
      const poi = regeo.pois?.[0];
      resolve({
        address: regeo.formattedAddress ?? '',
        // Prefer a nearby POI name over the raw address as the spot's name.
        name: poi?.name ?? regeo.addressComponent?.building ?? '',
      });
    });
  });
}
