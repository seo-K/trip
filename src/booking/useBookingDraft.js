import { useEffect, useRef, useState } from 'react';
import { CITIES, defaultGateway } from '../data/cities.js';
import { genId } from '../utils/id.js';

const EMPTY_LODGING = { name: '', nameLocal: '', address: '', addressLocal: '', lng: null, lat: null };
const EMPTY_STAY = { checkIn: '', checkOut: '' };

const flightKey = ({ flightNo, kind, date }) => `${flightNo || kind}|${date}`;

/**
 * 일정에 넣기 전까지 고치는 항공편과 숙소. 사진을 따로 올려도 서로 지우지 않는다.
 * lodging은 사진을 읽거나 직접 입력을 고르기 전까지 null이다.
 */
export function useBookingDraft(initialCityId) {
  const [cityId, setCityId] = useState(initialCityId ?? CITIES[0].id);
  const [flights, setFlights] = useState([]);
  const [lodging, setLodging] = useState(null);
  const [stay, setStay] = useState(EMPTY_STAY);
  // 숙소 사진을 다시 읽으면 값이 바뀌어, 위치를 새로 찾게 한다.
  const [lodgingId, setLodgingId] = useState(null);

  // 두 사진을 함께 읽는 동안에도 가장 최근 상태를 보고 채운다.
  const latest = useRef({ flights, lodging });
  useEffect(() => {
    latest.current = { flights, lodging };
  });

  const putFlights = (found) =>
    setFlights((prev) => {
      const known = new Set(prev.map(flightKey));
      const added = found.filter((flight) => !known.has(flightKey(flight)));
      return [...prev, ...added.map((flight) => ({ ...flight, id: genId() }))];
    });

  const putLodging = ({ checkIn = '', checkOut = '', name = '', nameLocal = '', addressLocal = '' }) => {
    setLodging({ ...EMPTY_LODGING, name, nameLocal, addressLocal, address: addressLocal });
    setStay({ checkIn, checkOut });
    setLodgingId(genId());
  };

  /**
   * 사진에서 읽은 예약을 채운다. 올린 칸(target)의 내용이 먼저이고, 다른 칸의 내용도
   * 있으면 그 칸이 비어 있을 때만 채운다.
   * @param {'flight'|'lodging'} target
   * @returns {{flight: boolean, lodging: boolean}} 채운 칸
   */
  const fill = (target, booking) => {
    const { flights: currentFlights, lodging: currentLodging } = latest.current;
    const hasStay = Boolean(booking.lodging?.name && booking.lodging.checkIn);
    const filled = {
      flight: booking.flights.length > 0 && (target === 'flight' || currentFlights.length === 0),
      lodging: target === 'lodging' ? Boolean(booking.lodging) : hasStay && !currentLodging,
    };
    if (filled.flight) putFlights(booking.flights);
    if (filled.lodging) putLodging(booking.lodging);
    if (booking.cityId && (filled.flight || (filled.lodging && currentFlights.length === 0))) {
      setCityId(booking.cityId);
    }
    return filled;
  };

  const addFlight = () => {
    const kind = flights.some((flight) => flight.kind === 'arrival') ? 'departure' : 'arrival';
    const date = kind === 'arrival' ? stay.checkIn : stay.checkOut;
    const gatewayId = flights[0]?.gatewayId ?? defaultGateway(cityId).id;
    setFlights((prev) => [
      ...prev,
      { id: genId(), kind, flightNo: '', date, departTime: '', arriveTime: '', gatewayId },
    ]);
  };

  return {
    cityId,
    flights,
    lodging,
    lodgingId,
    stay,
    setCityId,
    fill,
    addFlight,
    updateFlight: (id, patch) =>
      setFlights((prev) => prev.map((flight) => (flight.id === id ? { ...flight, ...patch } : flight))),
    removeFlight: (id) => setFlights((prev) => prev.filter((flight) => flight.id !== id)),
    addLodging: () => putLodging({}),
    updateLodging: (patch) => setLodging((prev) => prev && { ...prev, ...patch }),
    removeLodging: () => {
      setLodging(null);
      setStay(EMPTY_STAY);
    },
    updateStay: (patch) => setStay((prev) => ({ ...prev, ...patch })),
  };
}
