import { useEffect, useRef, useState } from 'react';
import { CITIES, defaultGateway } from '../data/cities.js';
import { genId } from '../utils/id.js';
import { mergeFlights, mergeLodgings } from './parseBooking.js';

const EMPTY_LODGING = {
  name: '',
  nameLocal: '',
  address: '',
  addressLocal: '',
  lng: null,
  lat: null,
  checkIn: '',
  checkOut: '',
};

const withId = (item) => (item.id ? item : { ...item, id: genId() });
const patchById = (id, patch) => (list) =>
  list.map((item) => (item.id === id ? { ...item, ...patch } : item));
const removeById = (id) => (list) => list.filter((item) => item.id !== id);

/** 일정에 넣기 전까지 고치는 항공편과 숙소. 사진을 더 올리면 이어서 채운다. */
export function useBookingDraft(initialCityId) {
  const [cityId, setCityId] = useState(initialCityId ?? CITIES[0].id);
  const [flights, setFlights] = useState([]);
  const [lodgings, setLodgings] = useState([]);

  // 사진을 읽는 동안 고친 내용도 지키려고 가장 최근 상태에 채운다.
  const latest = useRef({ flights, lodgings });
  useEffect(() => {
    latest.current = { flights, lodgings };
  });

  /**
   * 사진에서 읽은 예약을 채운다. 이미 있는 예약은 빈칸만 채운다.
   * @returns {{flights: number, lodgings: number}} 새로 채운 항공편과 숙소 수
   */
  const fill = (booking) => {
    const { flights: oldFlights, lodgings: oldLodgings } = latest.current;
    const found = booking.lodgings.map((lodging) => ({ ...lodging, address: lodging.addressLocal }));
    const nextFlights = mergeFlights(oldFlights, booking.flights).map(withId);
    const nextLodgings = mergeLodgings(oldLodgings, found).map((lodging) =>
      withId({ ...EMPTY_LODGING, ...lodging }),
    );
    setFlights(nextFlights);
    setLodgings(nextLodgings);
    if (booking.cityId && oldFlights.length === 0 && oldLodgings.length === 0) setCityId(booking.cityId);
    return {
      flights: nextFlights.length - oldFlights.length,
      lodgings: nextLodgings.length - oldLodgings.length,
    };
  };

  const addFlight = () => {
    const kind = flights.some((flight) => flight.kind === 'arrival') ? 'departure' : 'arrival';
    const date = (kind === 'arrival' ? lodgings[0]?.checkIn : lodgings.at(-1)?.checkOut) ?? '';
    const gatewayId = flights[0]?.gatewayId ?? defaultGateway(cityId).id;
    setFlights((prev) => [
      ...prev,
      withId({ kind, flightNo: '', date, departTime: '', arriveTime: '', gatewayId }),
    ]);
  };

  return {
    cityId,
    flights,
    lodgings,
    setCityId,
    fill,
    addFlight,
    addLodging: () => setLodgings((prev) => [...prev, withId(EMPTY_LODGING)]),
    updateFlight: (id, patch) => setFlights(patchById(id, patch)),
    updateLodging: (id, patch) => setLodgings(patchById(id, patch)),
    removeFlight: (id) => setFlights(removeById(id)),
    removeLodging: (id) => setLodgings(removeById(id)),
  };
}
