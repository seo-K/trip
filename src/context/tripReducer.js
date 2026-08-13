import { createTrip, createDay, createSpot } from '../data/models.js';
import { addDays } from '../utils/date.js';

/** Reassigns contiguous 0-based `order` values after any insert/remove/move. */
function reindexSpots(spots) {
  return spots.map((spot, i) => (spot.order === i ? spot : { ...spot, order: i }));
}

/** Reassigns contiguous 0-based `dayIndex` values. */
function reindexDays(days) {
  return days.map((day, i) => (day.dayIndex === i ? day : { ...day, dayIndex: i }));
}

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

    case 'ADD_DAY':
      return mapTrip(state, action.tripId, (trip) => {
        const last = trip.days[trip.days.length - 1];
        // Chain each new day off the previous day's date so dates auto-advance.
        const nextDate = last?.date ? addDays(last.date, 1) : null;
        const day = createDay({ dayIndex: trip.days.length, date: nextDate });
        return { ...trip, days: [...trip.days, day] };
      });

    case 'UPDATE_DAY':
      return mapDay(state, action.tripId, action.dayId, (day) => ({ ...day, ...action.patch }));

    case 'DELETE_DAY':
      return mapTrip(state, action.tripId, (trip) => ({
        ...trip,
        days: reindexDays(trip.days.filter((d) => d.id !== action.dayId)),
      }));

    case 'MOVE_DAY': {
      return mapTrip(state, action.tripId, (trip) => {
        const days = [...trip.days].sort((a, b) => a.dayIndex - b.dayIndex);
        const from = days.findIndex((d) => d.id === action.dayId);
        const to = from + action.direction;
        if (from < 0 || to < 0 || to >= days.length) return trip;
        [days[from], days[to]] = [days[to], days[from]];
        return { ...trip, days: reindexDays(days) };
      });
    }

    /* ---------------- Spots ---------------- */

    case 'ADD_SPOT':
      return mapDay(state, action.tripId, action.dayId, (day) => {
        const spot = createSpot({
          ...action.partial,
          order: day.spots.length,
          visitedDate: action.partial?.visitedDate ?? day.date ?? null,
        });
        return { ...day, spots: [...day.spots, spot] };
      });

    case 'UPDATE_SPOT':
      return mapDay(state, action.tripId, action.dayId, (day) => ({
        ...day,
        spots: day.spots.map((s) => (s.id === action.spotId ? { ...s, ...action.patch } : s)),
      }));

    case 'DELETE_SPOT':
      return mapDay(state, action.tripId, action.dayId, (day) => ({
        ...day,
        spots: reindexSpots(day.spots.filter((s) => s.id !== action.spotId)),
      }));

    /** Moves a spot up/down within its day; at a boundary it hops to the adjacent day. */
    case 'MOVE_SPOT': {
      return mapTrip(state, action.tripId, (trip) => {
        const days = [...trip.days].sort((a, b) => a.dayIndex - b.dayIndex);
        const dayPos = days.findIndex((d) => d.id === action.dayId);
        if (dayPos < 0) return trip;

        const spots = [...days[dayPos].spots].sort((a, b) => a.order - b.order);
        const from = spots.findIndex((s) => s.id === action.spotId);
        if (from < 0) return trip;

        const to = from + action.direction;

        if (to >= 0 && to < spots.length) {
          [spots[from], spots[to]] = [spots[to], spots[from]];
          const nextDays = days.map((d, i) =>
            i === dayPos ? { ...d, spots: reindexSpots(spots) } : d,
          );
          return { ...trip, days: nextDays };
        }

        // Out of bounds: move the spot into the neighbouring day, if one exists.
        const targetDayPos = dayPos + action.direction;
        if (targetDayPos < 0 || targetDayPos >= days.length) return trip;

        const [moved] = spots.splice(from, 1);
        const targetSpots = [...days[targetDayPos].spots].sort((a, b) => a.order - b.order);
        // Moving down lands at the top of the next day; moving up lands at the bottom.
        if (action.direction > 0) targetSpots.unshift(moved);
        else targetSpots.push(moved);

        const nextDays = days.map((d, i) => {
          if (i === dayPos) return { ...d, spots: reindexSpots(spots) };
          if (i === targetDayPos) {
            return {
              ...d,
              spots: reindexSpots(
                targetSpots.map((s) =>
                  // Re-stamp the visited date to the day it landed in, if it was inherited.
                  s.id === moved.id && d.date ? { ...s, visitedDate: d.date } : s,
                ),
              ),
            };
          }
          return d;
        });
        return { ...trip, days: nextDays };
      });
    }

    /* ---------------- Photos ---------------- */

    case 'ADD_PHOTOS':
      return mapDay(state, action.tripId, action.dayId, (day) => ({
        ...day,
        spots: day.spots.map((s) =>
          s.id === action.spotId ? { ...s, photos: [...s.photos, ...action.photos] } : s,
        ),
      }));

    case 'DELETE_PHOTO':
      return mapDay(state, action.tripId, action.dayId, (day) => ({
        ...day,
        spots: day.spots.map((s) =>
          s.id === action.spotId
            ? { ...s, photos: s.photos.filter((p) => p.id !== action.photoId) }
            : s,
        ),
      }));

    default:
      return state;
  }
}
