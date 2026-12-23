import { useMemo, useState } from 'react';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import { useTrips } from '../../context/TripContext.jsx';
import { CITIES, getCity, defaultGateway } from '../../data/cities.js';
import { todayISO, addDays, formatShortDate } from '../../utils/date.js';
import LocationSearchInput from '../sidebar/LocationSearchInput.jsx';
import styles from './NewTripModal.module.css';

/**
 * 여행 만들기. 도시·기간·공항·숙소를 먼저 받아 Day를 미리 깔고, 첫날/마지막날에
 * 공항을 자동으로 넣는다. 동선이 대부분 "공항 → 숙소 → ... → 숙소 → 공항"이라
 * 매번 손으로 넣지 않아도 되게 하려는 목적.
 */
export default function NewTripModal({ onClose, onBooking }) {
  const { dispatch } = useTrips();

  const [cityId, setCityId] = useState(CITIES[0].id);
  const [startDate, setStartDate] = useState(todayISO());
  const [dayCount, setDayCount] = useState(3);
  const [gatewayId, setGatewayId] = useState(defaultGateway(CITIES[0].id)?.id ?? '');
  // 숙소는 좌표까지 있어야 지도·택시 길찾기가 되므로 장소 검색을 그대로 쓴다.
  const [lodging, setLodging] = useState({
    name: '',
    nameLocal: '',
    address: '',
    addressLocal: '',
    lng: null,
    lat: null,
  });
  const [error, setError] = useState('');

  const city = getCity(cityId);
  const gateways = city?.gateways ?? [];
  const gateway = gateways.find((g) => g.id === gatewayId) ?? null;

  const endDate = useMemo(
    () => (dayCount > 1 ? addDays(startDate, dayCount - 1) : startDate),
    [startDate, dayCount],
  );

  const pickCity = (id) => {
    setCityId(id);
    // 도시가 바뀌면 이전 도시의 공항이 남으면 안 된다.
    setGatewayId(defaultGateway(id)?.id ?? '');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!startDate) {
      setError('시작일을 선택해 주세요.');
      return;
    }
    if (dayCount < 1 || dayCount > 30) {
      setError('여행 일수는 1~30일 사이로 입력해 주세요.');
      return;
    }

    dispatch({
      type: 'CREATE_TRIP_FROM_PLAN',
      plan: {
        cityId,
        gatewayId,
        startDate,
        dayCount: Number(dayCount),
        lodging: lodging.name.trim() ? { ...lodging, name: lodging.name.trim() } : null,
      },
    });
    onClose();
  };

  return (
    <Modal
      title="새 여행 만들기"
      subtitle="도시와 기간을 정하면 날짜별 일정이 만들어지고, 공항이 첫날·마지막날에 들어갑니다."
      onClose={onClose}
    >
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.booking}>
          <p className={styles.bookingText}>항공권이나 숙소 예약 캡처가 있으면 사진으로 채울 수 있습니다.</p>
          <Button onClick={onBooking}>예약 사진으로 채우기</Button>
        </div>

        <div className={styles.field}>
          <span className={styles.label}>도시</span>
          <div className={styles.cityGrid}>
            {CITIES.map((c) => (
              <button
                key={c.id}
                type="button"
                className={`${styles.cityButton} ${cityId === c.id ? styles.cityActive : ''}`}
                onClick={() => pickCity(c.id)}
                aria-pressed={cityId === c.id}
              >
                <span className={styles.cityName}>{c.name}</span>
                <span className={styles.cityLocal} lang="zh">
                  {c.nameLocal}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className={styles.row}>
          <div className={`${styles.field} ${styles.rowItem}`}>
            <label className={styles.label} htmlFor="new-trip-start">
              시작일
            </label>
            <input
              id="new-trip-start"
              type="date"
              className={styles.input}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />
          </div>
          <div className={`${styles.field} ${styles.rowItem}`}>
            <label className={styles.label} htmlFor="new-trip-days">
              일수
            </label>
            <input
              id="new-trip-days"
              type="number"
              min="1"
              max="30"
              className={styles.input}
              value={dayCount}
              onChange={(e) => setDayCount(e.target.value)}
            />
          </div>
        </div>

        <p className={styles.rangeNote}>
          {formatShortDate(startDate)} ~ {formatShortDate(endDate)} · {dayCount}일
        </p>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="new-trip-gateway">
            입출국 공항
          </label>
          <select
            id="new-trip-gateway"
            className={styles.select}
            value={gatewayId}
            onChange={(e) => setGatewayId(e.target.value)}
          >
            <option value="">넣지 않음</option>
            {gateways.map((g) => (
              <option key={g.id} value={g.id}>
                {g.name} ({g.nameLocal})
              </option>
            ))}
          </select>
          <p className={styles.hint}>
            첫날 맨 앞과 마지막날 맨 뒤에 자동으로 들어갑니다.
          </p>
        </div>

        <div className={styles.field}>
          <span className={styles.label}>숙소 (선택)</span>
          <LocationSearchInput
            value={lodging}
            cityId={cityId}
            canPickOnMap={false}
            onPick={(loc) =>
              setLodging((prev) => ({
                ...prev,
                name: prev.name.trim() || loc.name,
                nameLocal: loc.nameLocal || loc.name || '',
                addressLocal: loc.addressLocal || loc.address || '',
                address: loc.address,
                lng: loc.lng,
                lat: loc.lat,
              }))
            }
          />
          <input
            id="new-trip-lodging"
            className={styles.input}
            value={lodging.name}
            onChange={(e) => setLodging((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="숙소 이름 (예: 칭다오 힐튼)"
          />
          <p className={styles.hint}>
            각 Day에서 「+ 숙소」 버튼으로 넣을 수 있습니다.
          </p>
        </div>

        <div className={styles.preview}>
          <p className={styles.previewTitle}>이렇게 만들어집니다</p>
          <p className={styles.previewLine}>
            Day 1 · {formatShortDate(startDate)}
            {gateway ? ` — ${gateway.name}` : ''}
            {lodging.name.trim() ? ` → ${lodging.name.trim()}` : ''}
            <br />
            {dayCount > 2 && (
              <>
                Day 2 ~ Day {dayCount - 1} — 비어 있음
                <br />
              </>
            )}
            {dayCount > 1 && (
              <>
                Day {dayCount} · {formatShortDate(endDate)}
                {lodging.name.trim() ? ` — ${lodging.name.trim()} →` : ' —'}
                {gateway ? ` ${gateway.name}` : ''}
              </>
            )}
          </p>
        </div>

        {error && <p className={styles.error}>{error}</p>}

        <div className={styles.actions}>
          <Button variant="ghost" onClick={onClose}>
            취소
          </Button>
          <Button variant="primary" type="submit">
            여행 만들기
          </Button>
        </div>
      </form>
    </Modal>
  );
}
