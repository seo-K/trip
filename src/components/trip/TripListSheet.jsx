import { useTrips } from '../../context/TripContext.jsx';
import { tripEndDate } from '../../data/models.js';
import { formatTripDates } from '../../utils/date.js';
import Icon from '../ui/Icon.jsx';
import Sheet from '../ui/Sheet.jsx';
import SheetHeader from '../ui/SheetHeader.jsx';
import styles from './TripListSheet.module.css';

/** 저장한 여행 가운데 볼 여행 고르기. */
export default function TripListSheet({ onBack, onClose }) {
  const { trips, activeTripId, dispatch } = useTrips();

  const pick = (tripId) => {
    dispatch({ type: 'SET_ACTIVE_TRIP', tripId });
    onClose();
  };

  return (
    <Sheet label="다른 여행 보기" onClose={onClose}>
      <SheetHeader title="다른 여행 보기" onBack={onBack} />
      <ul>
        {trips.map((trip) => (
          <li key={trip.id}>
            <button
              type="button"
              className={styles.trip}
              aria-pressed={trip.id === activeTripId}
              onClick={() => pick(trip.id)}
            >
              <span className={styles.text}>
                <strong>{trip.name || '이름 없는 여행'}</strong>
                <span>{formatTripDates(trip.startDate, tripEndDate(trip))}</span>
              </span>
              {trip.id === activeTripId && <Icon name="check" size={22} weight={2.6} />}
            </button>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}
