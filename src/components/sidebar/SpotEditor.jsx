import { useEffect, useRef, useState } from 'react';
import { useMapControl } from '../../context/MapContext.jsx';
import { useTrips } from '../../context/TripContext.jsx';
import { hasCoords } from '../../data/models.js';
import { matchKnownPlace } from '../../data/placeSearch.js';
import { spotBefore } from '../../data/progress.js';
import { newSpotOrigin } from '../../data/visit.js';
import ActionButton from '../ui/ActionButton.jsx';
import Icon from '../ui/Icon.jsx';
import Sheet from '../ui/Sheet.jsx';
import PlaceSearch from './PlaceSearch.jsx';
import styles from './SpotEditor.module.css';

const locationOf = ({ nameLocal, addressLocal, address, placeId, lng, lat }) => ({
  nameLocal: nameLocal ?? '',
  addressLocal: addressLocal || address || '',
  address: address ?? '',
  placeId,
  lng,
  lat,
});

/** 이름과 위치를 고치는 화면. */
function SpotFields({ draft, onChange, onFindLocation, onSubmit, submitLabel }) {
  const mapped = hasCoords(draft);

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <label className={styles.field}>
        이름
        <input
          className={styles.input}
          value={draft.name}
          onChange={(event) => onChange({ name: event.target.value })}
          required
        />
      </label>
      <label className={styles.field}>
        중국어 이름
        <input
          className={styles.input}
          value={draft.nameLocal}
          onChange={(event) => onChange({ nameLocal: event.target.value })}
          placeholder="기사에게 보여줄 이름"
          lang="zh-CN"
        />
      </label>
      <div className={styles.field}>
        위치
        <button type="button" className={styles.location} onClick={onFindLocation}>
          <span lang="zh-CN">
            {mapped ? draft.addressLocal || draft.nameLocal || '지도에서 고른 위치' : '아직 없음'}
          </span>
          <strong>{mapped ? '바꾸기' : '찾기'}</strong>
        </button>
      </div>
      <div className={styles.submit}>
        <ActionButton look="fill" type="submit">
          {submitLabel}
        </ActionButton>
      </div>
    </form>
  );
}

/**
 * 장소를 넣거나 고치는 창. 넣을 때는 검색 결과를 누르면 바로 담긴다.
 *
 * @param {{trip: object, day: object, spot?: object, onClose: () => void}} props spot이 있으면 수정
 */
export default function SpotEditor({ trip, day, spot, onClose }) {
  const { dispatch, dispatchWithUndo } = useTrips();
  const { startPick, cancelPick, pickMode } = useMapControl();
  const [draft, setDraft] = useState(() =>
    spot ? { ...locationOf(spot), name: spot.name } : null,
  );
  const [finding, setFinding] = useState(!spot);
  const scrollTopRef = useRef(null); // 지도에서 고르기 전의 목록 위치

  // 지도에서 고르다가 다른 화면으로 가면 고르기를 끝낸다.
  useEffect(() => cancelPick, [cancelPick]);

  // 폰에서는 고르는 동안 지도가 화면을 채우므로, 끝나면 보던 목록 자리로 돌아온다.
  useEffect(() => {
    if (pickMode || scrollTopRef.current === null) return;
    window.scrollTo(0, scrollTopRef.current);
    scrollTopRef.current = null;
  }, [pickMode]);

  const add = (partial) => {
    dispatchWithUndo(
      { type: 'ADD_SPOT', tripId: trip.id, dayId: day.id, partial },
      `Day ${day.dayIndex + 1}에 ${partial.name} 담기 완료`,
    );
    onClose();
  };

  const changeLocation = (place) => {
    setDraft((current) => ({ ...locationOf(place), name: current?.name || place.name || '' }));
    setFinding(false);
  };

  const pickOnMap = () => {
    scrollTopRef.current = window.scrollY;
    startPick(({ lng, lat, name, address }) =>
      changeLocation({ lng, lat, address, name: name || address, nameLocal: name }),
    );
  };

  const save = () => {
    const name = draft.name.trim();
    if (!name) return;
    // 위치 없이 이름만 적어도 아는 장소면 위치를 채운다.
    const known = hasCoords(draft) ? null : matchKnownPlace(name, trip.cityId);
    const patch = { ...draft, ...known, name };
    if (!spot) {
      add(patch);
      return;
    }
    dispatch({ type: 'UPDATE_SPOT', tripId: trip.id, dayId: day.id, spotId: spot.id, patch });
    onClose();
  };

  // 지도를 누르는 동안에는 창을 치운다.
  if (pickMode) return null;

  const before = spot && spotBefore(day, spot.id);
  const from = spot ? before && hasCoords(before) && before : newSpotOrigin(trip, day);
  const title = spot ? '장소 수정' : `Day ${day.dayIndex + 1}에 장소 추가`;
  const back = finding && draft ? () => setFinding(false) : onClose;

  return (
    <Sheet label={title} onClose={onClose} tall={finding}>
      <header className={styles.header}>
        <h2>{finding && draft ? '위치 찾기' : title}</h2>
        <button type="button" className={styles.close} onClick={back} aria-label="닫기">
          <Icon name="close" size={24} weight={2.2} />
        </button>
      </header>
      {finding ? (
        <PlaceSearch
          trip={trip}
          from={from}
          onPick={draft ? changeLocation : add}
          onPickOnMap={pickOnMap}
          onUseName={
            draft
              ? undefined
              : (name) => add({ ...matchKnownPlace(name, trip.cityId), name })
          }
        />
      ) : (
        <SpotFields
          draft={draft}
          onChange={(patch) => setDraft((current) => ({ ...current, ...patch }))}
          onFindLocation={() => setFinding(true)}
          onSubmit={save}
          submitLabel={spot ? '저장' : '담기'}
        />
      )}
    </Sheet>
  );
}
