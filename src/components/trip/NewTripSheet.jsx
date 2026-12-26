import { useState } from 'react';
import { MAX_TRIP_DAYS } from '../../booking/applyBooking.js';
import { useTrips } from '../../context/TripContext.jsx';
import { CITIES, defaultGateway, getCity } from '../../data/cities.js';
import { addDays, formatTripDates } from '../../utils/date.js';
import LocationSearchInput from '../sidebar/LocationSearchInput.jsx';
import ActionButton from '../ui/ActionButton.jsx';
import Icon from '../ui/Icon.jsx';
import Sheet from '../ui/Sheet.jsx';
import SheetHeader from '../ui/SheetHeader.jsx';
import styles from './NewTripSheet.module.css';

const NO_LODGING = { name: '', nameLocal: '', address: '', addressLocal: '', lng: null, lat: null };

function CityPicker({ cityId, onPick }) {
  return (
    <fieldset className={styles['new-trip__field']}>
      <legend className={styles['new-trip__label']}>도시</legend>
      <div className={styles['new-trip__cities']}>
        {CITIES.map(({ id, name, nameLocal }) => (
          <button
            key={id}
            type="button"
            className={styles['new-trip__city']}
            onClick={() => onPick(id)}
            aria-pressed={cityId === id}
          >
            {name}
            <span lang="zh-CN">{nameLocal}</span>
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function DayStepper({ value, onChange }) {
  return (
    <div className={styles['new-trip__stepper']} role="group" aria-label="며칠 동안">
      <button type="button" onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="하루 줄이기">
        <Icon name="minus" size={20} weight={2.6} />
      </button>
      <output aria-live="polite">{value}일</output>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_TRIP_DAYS}
        aria-label="하루 늘리기"
      >
        <Icon name="plus" size={20} weight={2.6} />
      </button>
    </div>
  );
}

/** 접어 두는 선택 항목. 접혀 있어도 무엇이 들어가는지 보인다. */
function ExtraFields({ city, gatewayId, onGateway, lodging, onLodging }) {
  const gateway = city.gateways.find(({ id }) => id === gatewayId);
  const summary = [gateway?.name, lodging.name.trim()].filter(Boolean).join(', ') || '넣지 않음';

  const pickLodging = (place) =>
    onLodging({
      name: lodging.name.trim() || place.name,
      nameLocal: place.nameLocal || place.name || '',
      address: place.address,
      addressLocal: place.addressLocal || place.address || '',
      lng: place.lng,
      lat: place.lat,
    });

  return (
    <details className={styles['new-trip__extra']}>
      <summary className={styles['new-trip__summary']}>
        <span>
          <strong>공항과 숙소</strong>
          <span className={styles['new-trip__chosen']}>{summary}</span>
        </span>
        <Icon name="down" size={18} weight={2.2} />
      </summary>
      <label className={styles['new-trip__field']}>
        <span className={styles['new-trip__label']}>오가는 공항</span>
        <select
          className={styles['new-trip__input']}
          value={gatewayId}
          onChange={(event) => onGateway(event.target.value)}
        >
          <option value="">넣지 않음</option>
          {city.gateways.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
      </label>
      <div className={styles['new-trip__field']}>
        <span className={styles['new-trip__label']}>숙소</span>
        <input
          className={styles['new-trip__input']}
          value={lodging.name}
          onChange={(event) => onLodging({ ...lodging, name: event.target.value })}
          placeholder="숙소 이름"
          aria-label="숙소 이름"
        />
        <LocationSearchInput value={lodging} cityId={city.id} onPick={pickLodging} />
      </div>
    </details>
  );
}

/** 새 여행 만들기. 도시와 날짜만 정하면 되고, 공항과 숙소는 펼쳐서 넣는다. */
export default function NewTripSheet({ onBooking, onClose }) {
  const { dispatch } = useTrips();
  const [cityId, setCityId] = useState(CITIES[0].id);
  const [startDate, setStartDate] = useState('');
  const [undecided, setUndecided] = useState(false);
  const [dayCount, setDayCount] = useState(3);
  const [gatewayId, setGatewayId] = useState(defaultGateway(CITIES[0].id)?.id ?? '');
  const [lodging, setLodging] = useState(NO_LODGING);

  const pickCity = (id) => {
    setCityId(id);
    // 다른 도시의 공항이 남지 않게 한다.
    setGatewayId(defaultGateway(id)?.id ?? '');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const name = lodging.name.trim();
    dispatch({
      type: 'CREATE_TRIP_FROM_PLAN',
      plan: {
        cityId,
        gatewayId,
        startDate: undecided ? null : startDate,
        dayCount,
        lodging: name ? { ...lodging, name } : null,
      },
    });
    onClose();
  };

  return (
    <Sheet label="새 여행 만들기" onClose={onClose}>
      <SheetHeader title="새 여행 만들기" onClose={onClose} />
      <form className={styles['new-trip']} onSubmit={handleSubmit}>
        <CityPicker cityId={cityId} onPick={pickCity} />

        <div className={styles['new-trip__dates']}>
          <label className={styles['new-trip__field']}>
            <span className={styles['new-trip__label']}>떠나는 날</span>
            <input
              className={styles['new-trip__input']}
              type="date"
              value={undecided ? '' : startDate}
              onChange={(event) => setStartDate(event.target.value)}
              disabled={undecided}
              required
            />
          </label>
          <div className={styles['new-trip__field']}>
            <span className={styles['new-trip__label']}>며칠 동안</span>
            <DayStepper value={dayCount} onChange={setDayCount} />
          </div>
          <label className={styles['new-trip__check']}>
            <input
              type="checkbox"
              checked={undecided}
              onChange={(event) => setUndecided(event.target.checked)}
            />
            아직 미정
          </label>
          {!undecided && startDate && (
            <p className={styles['new-trip__range']}>
              {formatTripDates(startDate, addDays(startDate, dayCount - 1))}
            </p>
          )}
        </div>

        <ExtraFields
          city={getCity(cityId)}
          gatewayId={gatewayId}
          onGateway={setGatewayId}
          lodging={lodging}
          onLodging={setLodging}
        />

        <button type="button" className={styles['new-trip__booking']} onClick={onBooking}>
          예약 사진으로 채우기
        </button>

        <div className={styles['new-trip__submit']}>
          <ActionButton look="fill" type="submit">
            여행 만들기
          </ActionButton>
        </div>
      </form>
    </Sheet>
  );
}
