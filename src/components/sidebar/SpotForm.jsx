import { useState } from 'react';
import { useTrips } from '../../context/TripContext.jsx';
import { useMapControl } from '../../context/MapContext.jsx';
import { matchKnownPlace } from '../../data/placeSearch.js';
import { formatKoreanDate } from '../../utils/date.js';
import LocationSearchInput from './LocationSearchInput.jsx';
import PhotoUploader from './PhotoUploader.jsx';
import Button from '../ui/Button.jsx';
import styles from './SpotForm.module.css';

/**
 * Add/edit form for one spot. Passing `spot` switches it to edit mode.
 * Photos are written through immediately (they live in IndexedDB), while the
 * text fields are committed on save.
 */
export default function SpotForm({ trip, day, spot, onDone, onCancel, canPickOnMap = true }) {
  const { dispatch } = useTrips();
  const { cancelPick } = useMapControl();
  const isEdit = Boolean(spot);

  const [draft, setDraft] = useState(() => ({
    name: spot?.name ?? '',
    // 예전에 저장한 장소에는 이 필드가 없다 — 빈 문자열로 처리한다.
    nameLocal: spot?.nameLocal ?? '',
    addressLocal: spot?.addressLocal ?? '',
    address: spot?.address ?? '',
    placeId: spot?.placeId,
    lng: spot?.lng ?? null,
    lat: spot?.lat ?? null,
    notes: spot?.notes ?? '',
    visitedDate: spot?.visitedDate ?? day.date ?? '',
    photos: spot?.photos ?? [],
  }));
  const [error, setError] = useState('');

  // 위치 없이 이름만 적어도 아는 장소면 좌표를 채운다.
  const suggestion = draft.lng === null ? matchKnownPlace(draft.name, trip.cityId) : null;

  const update = (patch) => setDraft((prev) => ({ ...prev, ...patch }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!draft.name.trim()) {
      setError('장소 이름을 입력해 주세요.');
      return;
    }

    const patch = {
      placeId: draft.placeId,
      nameLocal: draft.nameLocal.trim(),
      addressLocal: draft.addressLocal,
      address: draft.address,
      lng: draft.lng,
      lat: draft.lat,
      ...suggestion,
      name: draft.name.trim(),
      notes: draft.notes,
      // 방문 날짜는 소속된 Day에서 파생된다.
      visitedDate: day.date ?? null,
      photos: draft.photos,
    };

    if (isEdit) {
      dispatch({ type: 'UPDATE_SPOT', tripId: trip.id, dayId: day.id, spotId: spot.id, patch });
    } else {
      dispatch({ type: 'ADD_SPOT', tripId: trip.id, dayId: day.id, partial: patch });
    }
    cancelPick();
    onDone();
  };

  const handleCancel = () => {
    cancelPick();
    onCancel();
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <div className={styles.field}>
        <span className={styles.label}>위치</span>
        <LocationSearchInput
          value={draft}
          cityId={trip.cityId}
          suggestion={suggestion}
          canPickOnMap={canPickOnMap}
          onPick={(loc) =>
            update({
              // 표시용 이름은 사용자가 이미 입력했으면 건드리지 않는다.
              name: draft.name.trim() || loc.name,
              // 중국어 원본은 한국어 이름과 무관하게 **항상** 보존한다.
              // 이걸 name에만 넣으면 한국어를 치는 순간 사라진다.
              nameLocal: loc.nameLocal || loc.name || '',
              addressLocal: loc.addressLocal || loc.address || '',
              address: loc.address,
              placeId: loc.placeId,
              lng: loc.lng,
              lat: loc.lat,
            })
          }
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor={`spot-name-${day.id}`}>
          장소 이름
        </label>
        <input
          id={`spot-name-${day.id}`}
          className={styles.input}
          value={draft.name}
          onChange={(e) => update({ name: e.target.value })}
          placeholder="예: 와이탄 야경"
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor={`spot-name-local-${day.id}`}>
          현지 이름 (중국어)
        </label>
        <input
          id={`spot-name-local-${day.id}`}
          className={styles.input}
          value={draft.nameLocal}
          onChange={(e) => update({ nameLocal: e.target.value })}
          placeholder="예: 台东夜市"
          lang="zh"
        />
        <p className={styles.hint}>택시 기사에게 보여주거나 복사할 때 쓰입니다.</p>
      </div>

      {/* 방문 날짜는 이 장소가 속한 Day에서 자동으로 정해진다. 다른 날로 옮기면
          따라 바뀌므로 여기서 따로 고치지 않는다. */}
      <div className={styles.field}>
        <span className={styles.label}>방문 날짜</span>
        <p className={styles.hint}>
          {formatKoreanDate(day.date) || '여행 시작일을 먼저 설정하세요'} · Day{' '}
          {day.dayIndex + 1}에 속합니다
        </p>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor={`spot-notes-${day.id}`}>
          메모
        </label>
        <textarea
          id={`spot-notes-${day.id}`}
          className={styles.textarea}
          value={draft.notes}
          onChange={(e) => update({ notes: e.target.value })}
          placeholder="무엇을 했는지, 어땠는지 기록해 보세요"
        />
      </div>

      <div className={styles.field}>
        <span className={styles.label}>사진</span>
        <PhotoUploader photos={draft.photos} onChange={(photos) => update({ photos })} />
      </div>

      {error && <p className={styles.error}>{error}</p>}

      <div className={styles.actions}>
        <Button variant="ghost" onClick={handleCancel}>
          취소
        </Button>
        <Button variant="primary" type="submit">
          {isEdit ? '수정 완료' : '장소 추가'}
        </Button>
      </div>
    </form>
  );
}
