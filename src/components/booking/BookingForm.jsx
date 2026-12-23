import { useState } from 'react';
import { findBookingProblem, planTripDates } from '../../booking/applyBooking.js';
import { CITIES, defaultGateway } from '../../data/cities.js';
import { addDays, formatShortDate, todayISO } from '../../utils/date.js';
import { genId } from '../../utils/id.js';
import Button from '../ui/Button.jsx';
import FlightFields from './FlightFields.jsx';
import LodgingFields from './LodgingFields.jsx';
import styles from './Booking.module.css';

const EMPTY_LODGING = { name: '', nameLocal: '', address: '', addressLocal: '', lng: null, lat: null };
const NEW_TRIP = { startDate: todayISO(), dayCount: 0 };

/**
 * 읽은 예약을 고치는 화면.
 * @param {{result: {booking: object, text: string}, activeTrip: object|null, onSave: Function, onRetry: Function}} props
 */
export default function BookingForm({ result, activeTrip, onSave, onRetry }) {
  const { booking, text } = result;
  const [cityId, setCityId] = useState(booking.cityId ?? activeTrip?.cityId ?? CITIES[0].id);
  const [isNewTrip, setIsNewTrip] = useState(!activeTrip);
  const [flights, setFlights] = useState(() => booking.flights.map((flight) => ({ ...flight, id: genId() })));
  const [lodging, setLodging] = useState(() => ({
    ...EMPTY_LODGING,
    name: booking.lodging?.name ?? '',
    nameLocal: booking.lodging?.nameLocal ?? '',
    addressLocal: booking.lodging?.addressLocal ?? '',
    address: booking.lodging?.addressLocal ?? '',
  }));
  const [stay, setStay] = useState({
    checkIn: booking.lodging?.checkIn ?? '',
    checkOut: booking.lodging?.checkOut ?? '',
  });
  const [error, setError] = useState('');

  const isEmpty = booking.flights.length === 0 && !booking.lodging;
  const hasLodging = Boolean(lodging.name.trim());
  const entry = {
    flights,
    lodging: hasLodging ? { ...lodging, name: lodging.name.trim() } : null,
    checkIn: hasLodging ? stay.checkIn : '',
    checkOut: hasLodging ? stay.checkOut : '',
  };
  const target = isNewTrip
    ? NEW_TRIP
    : { startDate: activeTrip.startDate, dayCount: activeTrip.days.length };
  const plan = planTripDates(target, entry);
  const problem = findBookingProblem(target, entry);
  const movesTrip = !isNewTrip && plan && plan.startDate !== activeTrip.startDate;

  const updateFlight = (id, patch) =>
    setFlights((prev) => prev.map((flight) => (flight.id === id ? { ...flight, ...patch } : flight)));
  const addFlight = () => {
    const kind = flights.some((flight) => flight.kind === 'arrival') ? 'departure' : 'arrival';
    const date = kind === 'arrival' ? stay.checkIn : stay.checkOut;
    const gatewayId = flights[0]?.gatewayId ?? defaultGateway(cityId).id;
    setFlights((prev) => [
      ...prev,
      { id: genId(), kind, flightNo: '', date, departTime: '', arriveTime: '', gatewayId },
    ]);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError(problem);
    if (problem) return;
    onSave({ tripId: isNewTrip ? null : activeTrip.id, cityId, booking: entry });
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      {isEmpty && text && (
        <p className={styles.notice} role="status">
          사진에서 항공편이나 숙소를 찾지 못했습니다. 아래에 직접 적거나 다른 사진을 골라 주세요.
        </p>
      )}

      <fieldset className={styles.group}>
        <legend className={styles.legend}>항공편</legend>
        {flights.map((flight, i) => (
          <FlightFields
            key={flight.id}
            flight={flight}
            number={i + 1}
            onChange={(patch) => updateFlight(flight.id, patch)}
            onRemove={() => setFlights((prev) => prev.filter(({ id }) => id !== flight.id))}
          />
        ))}
        <Button onClick={addFlight}>+ 항공편 추가</Button>
      </fieldset>

      <LodgingFields
        lodging={lodging}
        stay={stay}
        cityId={cityId}
        onChange={(patch) => setLodging((prev) => ({ ...prev, ...patch }))}
        onStayChange={(patch) => setStay((prev) => ({ ...prev, ...patch }))}
      />

      <fieldset className={styles.group}>
        <legend className={styles.legend}>넣을 여행</legend>
        {activeTrip && (
          <div className={styles.choices}>
            <label className={styles.choice}>
              <input
                type="radio"
                name="booking-target"
                checked={!isNewTrip}
                onChange={() => setIsNewTrip(false)}
              />
              {activeTrip.name || '지금 여행'}
            </label>
            <label className={styles.choice}>
              <input
                type="radio"
                name="booking-target"
                checked={isNewTrip}
                onChange={() => setIsNewTrip(true)}
              />
              새 여행 만들기
            </label>
          </div>
        )}
        {isNewTrip && (
          <label className={styles.field}>
            <span className={styles.label}>도시</span>
            <select className={styles.input} value={cityId} onChange={(e) => setCityId(e.target.value)}>
              {CITIES.map((city) => (
                <option key={city.id} value={city.id}>
                  {city.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {plan && !problem && (
          <p className={styles.notice}>
            {movesTrip && '예약 날짜에 맞춰 여행 날짜가 바뀝니다. '}
            {formatShortDate(plan.startDate)}부터 {formatShortDate(addDays(plan.startDate, plan.dayCount - 1))}
            까지 {plan.dayCount}일 일정이 됩니다.
          </p>
        )}
      </fieldset>

      {text && (
        <details className={styles.details}>
          <summary className={styles.summary}>사진에서 읽은 글자 전체 보기</summary>
          <pre className={styles.rawText}>{text}</pre>
        </details>
      )}

      {error && problem && (
        <p className={styles.error} role="alert">
          {problem}
        </p>
      )}

      <div className={styles.actions}>
        <Button variant="ghost" onClick={onRetry}>
          다른 사진 고르기
        </Button>
        <Button variant="primary" type="submit">
          일정에 넣기
        </Button>
      </div>
    </form>
  );
}
