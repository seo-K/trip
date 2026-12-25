import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useArrivalProfile } from '../../arrival/useArrivalProfile.js';
import { usePlanner } from '../../context/PlannerContext.jsx';
import { useTrips } from '../../context/TripContext.jsx';
import { tripPhase } from '../../data/progress.js';
import { countSpots } from '../../data/tripPlaces.js';
import { useOfflineSave } from '../../offline/useOfflineSave.js';
import ArrivalSheet from '../arrival/ArrivalSheet.jsx';
import DayList from '../sidebar/DayList.jsx';
import TripHeader from '../sidebar/TripHeader.jsx';
import Button from '../ui/Button.jsx';
import Modal from '../ui/Modal.jsx';
import DayTabs from './DayTabs.jsx';
import DayTimeline from './DayTimeline.jsx';
import NewTripModal from './NewTripModal.jsx';
import OfflineSheet from './OfflineSheet.jsx';
import PasteTripModal from './PasteTripModal.jsx';
import PrepTiles from './PrepTiles.jsx';
import ThemeSheet from './ThemeSheet.jsx';
import TripBar from './TripBar.jsx';
import styles from './TripPage.module.css';

const BookingModal = lazy(() => import('../booking/BookingModal.jsx'));

/** 아직 담은 장소가 없을 때 시작하는 방법. */
function StartGuide({ hasTrip, onAdd, onBooking, onPaste }) {
  const { openCourseList } = usePlanner();
  return (
    <section className={styles.start} data-list>
      <h2>일정을 어떻게 시작할까요?</h2>
      <div className={styles.startActions}>
        <Button variant="primary" onClick={openCourseList}>
          추천 코스 고르기
        </Button>
        <Button onClick={onAdd}>직접 짜기</Button>
        <Button onClick={onBooking}>예약 사진으로 채우기</Button>
        {!hasTrip && <Button onClick={onPaste}>복사한 일정 붙여넣기</Button>}
      </div>
    </section>
  );
}

/**
 * 일정 화면. 출발 전, 여행 중, 편집을 한 곳에서 한다.
 *
 * @param {{onShow: (spot: object) => void}} props onShow: 기사에게 보여주는 화면 열기
 */
export default function TripPage({ onShow }) {
  const { activeTrip, dismissUndo } = useTrips();
  const { today, day, editing, setEditing } = usePlanner();
  const offline = useOfflineSave(activeTrip?.cityId);
  const arrival = useArrivalProfile();
  const [opened, setOpened] = useState(null);
  const pageRef = useRef(null);

  const close = () => setOpened(null);
  const open = (name) => () => {
    // 방금 넣은 뒤 이어서 열면 알림이 창을 가린다.
    dismissUndo();
    setOpened(name);
  };

  // 테마 창 위로 지금 색이 가장 많이 쓰인 표지판이 보이게 한다.
  useEffect(() => {
    if (opened !== 'theme') return;
    pageRef.current?.querySelector('[data-next-stop]')?.scrollIntoView({ block: 'center' });
  }, [opened]);

  const isEmpty = countSpots(activeTrip) === 0;
  const booked = Boolean(activeTrip?.lodging?.name);
  const openLodging = booked ? () => onShow(activeTrip.lodging, true) : open('booking');

  return (
    <>
      {activeTrip && (
        <TripBar onSettings={open('settings')} onTheme={open('theme')} onLodging={openLodging} />
      )}
      <div ref={pageRef} className={styles.page}>
        {isEmpty && !editing && (
          <StartGuide
            hasTrip={Boolean(activeTrip)}
            onAdd={activeTrip ? () => setEditing(true) : open('create')}
            onBooking={open('booking')}
            onPaste={open('paste')}
          />
        )}
        {activeTrip && editing && (
          <div className={styles.editor}>
            <DayList trip={activeTrip} />
          </div>
        )}
        {activeTrip && !editing && !isEmpty && (
          <>
            <DayTabs days={activeTrip.days} />
            <div data-list>
              {tripPhase(activeTrip, today) === 'before' && (
                <PrepTiles
                  offlineSaved={offline.status === 'saved'}
                  onOffline={open('offline')}
                  booked={booked}
                  onBooking={openLodging}
                  arrivalFilled={arrival.filled}
                  onArrival={open('arrival')}
                />
              )}
              {day && <DayTimeline key={day.id} trip={activeTrip} day={day} onShow={onShow} />}
            </div>
          </>
        )}
      </div>

      {opened === 'theme' && <ThemeSheet tripId={activeTrip.id} onClose={close} />}
      {opened === 'offline' && <OfflineSheet trip={activeTrip} offline={offline} onClose={close} />}
      {opened === 'arrival' && (
        <ArrivalSheet trip={activeTrip} arrival={arrival} onBooking={open('booking')} onClose={close} />
      )}
      {opened === 'settings' && (
        <Modal title="여행" onClose={close}>
          <TripHeader
            onCreate={open('create')}
            onBooking={open('booking')}
            onArrival={open('arrival')}
            onOffline={open('offline')}
            onPaste={open('paste')}
          />
        </Modal>
      )}
      {opened === 'create' && <NewTripModal onClose={close} onBooking={open('booking')} />}
      {opened === 'paste' && <PasteTripModal onClose={close} />}
      {opened === 'booking' && (
        <Suspense fallback={null}>
          <BookingModal onClose={close} />
        </Suspense>
      )}
    </>
  );
}
