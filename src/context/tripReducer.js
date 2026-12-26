import { createTrip, createDay, createSpot, applyTripDates } from '../data/models.js';
import { getCity, defaultGateway, getGateway, gatewayToSpot } from '../data/cities.js';
import { getPlace, placeToSpot } from '../data/places.js';
import { placeIdsIn } from '../data/tripPlaces.js';
import { suggestDays } from '../data/coursePlan.js';
import { LODGING_NOTE, lodgingOn } from '../data/lodging.js';
import { lastVisitIndex } from '../data/visit.js';
import { applyBooking } from '../booking/applyBooking.js';
import { isAirport } from '../booking/flightNote.js';

/** Reassigns contiguous 0-based `order` values after any insert/remove/move. */
function reindexSpots(spots) {
  return spots.map((spot, i) => (spot.order === i ? spot : { ...spot, order: i }));
}

// dayIndex 재부여는 applyTripDates()가 날짜 재계산과 함께 처리한다 —
// 두 가지가 항상 같이 일어나야 해서 한 곳으로 합쳤다.

/** Applies `fn` to the trip matching `tripId`, stamping updatedAt. */
function mapTrip(state, tripId, fn) {
  return {
    ...state,
    trips: state.trips.map((trip) =>
      trip.id === tripId ? { ...fn(trip), updatedAt: new Date().toISOString() } : trip,
    ),
  };
}

/** Applies `fn` to one day inside a trip. */
function mapDay(state, tripId, dayId, fn) {
  return mapTrip(state, tripId, (trip) => ({
    ...trip,
    days: trip.days.map((day) => (day.id === dayId ? fn(day) : day)),
  }));
}

/** 장소 하나의 값을 바꾼다. */
function patchSpot(state, tripId, dayId, spotId, patch) {
  return mapDay(state, tripId, dayId, (day) => ({
    ...day,
    spots: day.spots.map((spot) => (spot.id === spotId ? { ...spot, ...patch } : spot)),
  }));
}

/** 이미 담은 장소를 빼고 일정에 넣을 장소를 만든다. */
function createPlaceSpots(placeIds, savedIds) {
  return placeIds
    .filter((id) => !savedIds.has(id) && getPlace(id))
    .map((id) => createSpot(placeToSpot(getPlace(id))));
}

/** 숙소와 돌아가는 공항 앞에 장소를 넣는다. */
function insertVisits(day, spots) {
  const at = lastVisitIndex(day);
  return { ...day, spots: [...day.spots.slice(0, at), ...spots, ...day.spots.slice(at)] };
}

/** 코스의 하루하루를 고른 날에 넣는다. 날 id가 null이면 새 날을 붙인다. */
function fillDays(tripDays, courseDays, dayIds) {
  return courseDays.reduce((days, spots, i) => {
    if (dayIds[i] === null) return [...days, createDay({ spots })];
    return days.map((day) => (day.id === dayIds[i] ? insertVisits(day, spots) : day));
  }, tripDays);
}

export const initialState = { trips: [], activeTripId: null };

export function tripReducer(state, action) {
  switch (action.type) {
    case 'HYDRATE':
      return { trips: action.trips ?? [], activeTripId: action.activeTripId ?? null };

    /* ---------------- Trips ---------------- */

    case 'ADD_TRIP': {
      const trip = createTrip(action.partial);
      return { ...state, trips: [...state.trips, trip], activeTripId: trip.id };
    }

    /**
     * 마법사로 여행을 만든다: 도시·기간·공항·숙소를 받아 Day를 미리 깔고
     * 첫날 맨 앞·마지막날 맨 뒤에 공항을 넣는다. 실제 동선이 대부분
     * "공항 → 숙소 → ... → 숙소 → 공항"이라 매번 넣는 수고를 덜어준다.
     */
    case 'CREATE_TRIP_FROM_PLAN': {
      const { cityId, gatewayId, startDate, dayCount, lodging, name } = action.plan;
      const city = getCity(cityId);
      // gatewayId가 빈 문자열이면 "넣지 않음"을 명시적으로 고른 것 —
      // undefined(값을 아예 안 준 경우)일 때만 기본 공항으로 채운다.
      const gateway =
        gatewayId === '' || gatewayId === null
          ? null
          : (getGateway(cityId, gatewayId) ?? defaultGateway(cityId));

      const days = Array.from({ length: Math.max(1, dayCount) }, (_, i) =>
        createDay({ dayIndex: i }),
      );

      const airport = (notes) => (gateway ? [createSpot({ ...gatewayToSpot(gateway), notes })] : []);
      const hotel = () => (lodging?.name ? [createSpot({ ...lodging, notes: LODGING_NOTE })] : []);

      // 첫날: 공항 도착 → 숙소 체크인. 마지막날: 숙소 체크아웃 → 공항 출발
      days[0].spots.push(...airport('도착'), ...hotel());
      days.at(-1).spots.push(...(days.length > 1 ? hotel() : []), ...airport('출발'));

      const trip = applyTripDates(
        createTrip({
          name: name?.trim() || (city ? `${city.name} 여행` : '새 여행'),
          startDate,
          cityId,
          gatewayId: gateway?.id ?? null,
          lodging: lodging?.name ? lodging : null,
          days,
        }),
      );

      return { ...state, trips: [...state.trips, trip], activeTripId: trip.id };
    }

    /**
     * 추천 코스를 통째로 담는다. tripId가 없으면 그 도시의 새 여행을 만든다.
     * dayIds는 코스의 하루하루를 담을 날, startDate는 새 여행의 출발일(미정이면 null)이다.
     */
    case 'ADD_COURSE': {
      const { tripId, cityId, days, dayIds, startDate = null } = action;
      const saved = placeIdsIn(state.trips.find((t) => t.id === tripId));
      const courseDays = days.map((ids) => createPlaceSpots(ids, saved)).filter((spots) => spots.length > 0);
      if (tripId) {
        const next = mapTrip(state, tripId, (trip) =>
          applyTripDates({
            ...trip,
            cityId,
            days: fillDays(trip.days, courseDays, dayIds ?? suggestDays(trip, courseDays.length)),
          }),
        );
        return { ...next, activeTripId: tripId };
      }
      const trip = applyTripDates(
        createTrip({
          name: `${getCity(cityId).name} 여행`,
          cityId,
          startDate,
          days: courseDays.map((spots) => createDay({ spots })),
        }),
      );
      return { trips: [...state.trips, trip], activeTripId: trip.id };
    }

    /** 추천 장소 한 곳을 고른 날에 담는다. dayId가 없으면 새 날을 붙인다. */
    case 'ADD_PLACE': {
      const { tripId, dayId, placeId } = action;
      return mapTrip(state, tripId, (trip) => {
        const spots = createPlaceSpots([placeId], placeIdsIn(trip));
        const days = dayId
          ? trip.days.map((day) => (day.id === dayId ? insertVisits(day, spots) : day))
          : [...trip.days, createDay({ spots })];
        return applyTripDates({ ...trip, days });
      });
    }

    /** 예약 사진에서 읽은 항공편과 숙소를 넣는다. tripId가 없으면 새 여행을 만든다. */
    case 'APPLY_BOOKING': {
      const { tripId, cityId, booking } = action;
      if (tripId) return mapTrip(state, tripId, (trip) => applyBooking(trip, booking));
      const city = getCity(cityId);
      const trip = applyBooking(
        createTrip({ name: city ? `${city.name} 여행` : '새 여행', cityId, days: [] }),
        booking,
      );
      return { trips: [...state.trips, trip], activeTripId: trip.id };
    }

    /** 숙소 정보 수정. */
    case 'SET_LODGING':
      return mapTrip(state, action.tripId, (trip) => ({ ...trip, lodging: action.lodging }));

    /** 그날 묵는 숙소를 하루의 끝에 넣는다. */
    case 'ADD_LODGING_TO_DAY':
      return mapDay(state, action.tripId, action.dayId, (day) => {
        const trip = state.trips.find((t) => t.id === action.tripId);
        const lodging = lodgingOn(trip, day);
        if (!lodging) return day;
        const spot = createSpot({
          ...lodging,
          notes: LODGING_NOTE,
          order: day.spots.length,
          visitedDate: day.date ?? null,
        });
        return { ...day, spots: [...day.spots, spot] };
      });

    case 'SET_THEME':
      return mapTrip(state, action.tripId, (trip) => ({ ...trip, themeId: action.themeId }));

    /** 다른 기기에서 복사해 온 여행을 넣는다. */
    case 'IMPORT_TRIP':
      return { trips: [...state.trips, action.trip], activeTripId: action.trip.id };

    /** 백업 파일에서 불러온 여행을 넣는다. 보고 있던 여행은 그대로 둔다. */
    case 'IMPORT_TRIPS':
      return {
        trips: [...state.trips, ...action.trips],
        activeTripId: state.activeTripId ?? action.trips[0]?.id ?? null,
      };

    /* ---------------- 여행 중 기록 ---------------- */

    /** 다녀온 때를 남긴다. */
    case 'ARRIVE_SPOT':
      return patchSpot(state, action.tripId, action.dayId, action.spotId, { arrivedAt: action.at, skipped: false });

    /** 가지 않고 다음 장소로 넘어간다. */
    case 'SKIP_SPOT':
      return patchSpot(state, action.tripId, action.dayId, action.spotId, { arrivedAt: null, skipped: true });

    /** 다녀옴이나 건너뜀 표시를 지운다. */
    case 'CLEAR_ARRIVAL':
      return patchSpot(state, action.tripId, action.dayId, action.spotId, { arrivedAt: null, skipped: false });

    case 'RENAME_TRIP':
      return mapTrip(state, action.tripId, (trip) => ({ ...trip, name: action.name }));

    case 'DELETE_TRIP': {
      const trips = state.trips.filter((t) => t.id !== action.tripId);
      const activeTripId =
        state.activeTripId === action.tripId ? (trips[0]?.id ?? null) : state.activeTripId;
      return { ...state, trips, activeTripId };
    }

    case 'SET_ACTIVE_TRIP':
      return { ...state, activeTripId: action.tripId };

    /* ---------------- Days ---------------- */

    /** 여행 시작일. 모든 Day 날짜가 여기서 파생되므로 전체가 통째로 밀린다. */
    case 'SET_TRIP_START_DATE':
      return mapTrip(state, action.tripId, (trip) =>
        applyTripDates({ ...trip, startDate: action.startDate }),
      );

    case 'ADD_DAY':
      return mapTrip(state, action.tripId, (trip) =>
        applyTripDates({
          ...trip,
          days: [...trip.days, createDay({ dayIndex: trip.days.length })],
        }),
      );

    case 'UPDATE_DAY':
      return mapDay(state, action.tripId, action.dayId, (day) => ({ ...day, ...action.patch }));

    case 'DELETE_DAY':
      return mapTrip(state, action.tripId, (trip) =>
        // 날짜는 위치에서 파생되므로, 날을 지우면 뒤 날들이 당겨진다.
        applyTripDates({ ...trip, days: trip.days.filter((d) => d.id !== action.dayId) }),
      );

    case 'MOVE_DAY': {
      return mapTrip(state, action.tripId, (trip) => {
        const days = [...trip.days].sort((a, b) => a.dayIndex - b.dayIndex);
        const from = days.findIndex((d) => d.id === action.dayId);
        const to = from + action.direction;
        if (from < 0 || to < 0 || to >= days.length) return trip;
        [days[from], days[to]] = [days[to], days[from]];
        return applyTripDates({ ...trip, days });
      });
    }

    /* ---------------- Spots ---------------- */

    /** 장소는 숙소와 돌아가는 공항 앞에, 공항은 맨 뒤에 넣는다. */
    case 'ADD_SPOT':
      return mapDay(state, action.tripId, action.dayId, (day) => {
        const spot = createSpot({
          ...action.partial,
          visitedDate: action.partial?.visitedDate ?? day.date ?? null,
        });
        const next = isAirport(spot) ? { ...day, spots: [...day.spots, spot] } : insertVisits(day, [spot]);
        return { ...next, spots: reindexSpots(next.spots) };
      });

    case 'UPDATE_SPOT':
      return patchSpot(state, action.tripId, action.dayId, action.spotId, action.patch);

    case 'DELETE_SPOT':
      return mapDay(state, action.tripId, action.dayId, (day) => ({
        ...day,
        spots: reindexSpots(day.spots.filter((s) => s.id !== action.spotId)),
      }));

    /** 추천 장소를 여행에서 뺀다. 여러 날에 담겨 있으면 모두 뺀다. */
    case 'REMOVE_PLACE':
      return mapTrip(state, action.tripId, (trip) => ({
        ...trip,
        days: trip.days.map((day) => ({
          ...day,
          spots: reindexSpots(day.spots.filter((s) => s.placeId !== action.placeId)),
        })),
      }));

    /**
     * 장소를 임의의 (날, 위치)로 옮긴다. 드래그앤드롭과 ↑↓ 버튼이 **둘 다** 이걸
     * 쓴다. 예전 MOVE_SPOT은 방향(±1)만 받아서 날 경계를 넘는 판정을 호출부가
     * 따로 해야 했고, 그 판정이 dayIndex 값을 개수와 비교하는 바람에 깨졌다.
     * 여기서는 목적지를 그대로 받으므로 경계 계산이 아예 없다.
     */
    case 'REORDER_SPOT': {
      const { fromDayId, fromIndex, toDayId, toIndex } = action;
      return mapTrip(state, action.tripId, (trip) => {
        const days = [...trip.days].sort((a, b) => a.dayIndex - b.dayIndex);
        const fromPos = days.findIndex((d) => d.id === fromDayId);
        const toPos = days.findIndex((d) => d.id === toDayId);
        if (fromPos < 0 || toPos < 0) return trip;

        const fromSpots = [...days[fromPos].spots].sort((a, b) => a.order - b.order);
        if (fromIndex < 0 || fromIndex >= fromSpots.length) return trip;

        const [moved] = fromSpots.splice(fromIndex, 1);

        // 같은 날 안에서는 방금 빼낸 배열에 다시 넣어야 위치가 맞는다.
        const toSpots =
          fromPos === toPos
            ? fromSpots
            : [...days[toPos].spots].sort((a, b) => a.order - b.order);

        const target = days[toPos];
        const insertAt = Math.max(0, Math.min(toIndex, toSpots.length));
        // 다른 날로 갔으면 방문 날짜를 도착한 날로 다시 찍고, 못 가서 건너뛴 곳은 다시 갈 곳으로 돌린다.
        const placed = fromPos === toPos ? moved : { ...moved, skipped: false };
        toSpots.splice(insertAt, 0, target.date ? { ...placed, visitedDate: target.date } : placed);

        const nextDays = days.map((d, i) => {
          if (i === fromPos && i === toPos) return { ...d, spots: reindexSpots(toSpots) };
          if (i === fromPos) return { ...d, spots: reindexSpots(fromSpots) };
          if (i === toPos) return { ...d, spots: reindexSpots(toSpots) };
          return d;
        });
        return { ...trip, days: nextDays };
      });
    }

    default:
      return state;
  }
}
