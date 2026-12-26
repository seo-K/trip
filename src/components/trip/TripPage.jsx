import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { useArrivalProfile } from '../../arrival/useArrivalProfile.js';
import { usePlanner } from '../../context/PlannerContext.jsx';
import { useTrips } from '../../context/TripContext.jsx';
import { usePrep } from '../../prep/usePrep.js';
import { lodgingOn } from '../../data/lodging.js';
import { tripPhase } from '../../data/progress.js';
import { countSpots } from '../../data/tripPlaces.js';
import { hasMapFile } from '../../offline/offlineMaps.js';
import { useOfflineSave } from '../../offline/useOfflineSave.js';
import ArrivalSheet from '../arrival/ArrivalSheet.jsx';
import DayList from '../sidebar/DayList.jsx';
import ActionButton from '../ui/ActionButton.jsx';
import Button from '../ui/Button.jsx';
import ErrorBoundary from '../ui/ErrorBoundary.jsx';
import Modal from '../ui/Modal.jsx';
import BackupSheet from './BackupSheet.jsx';
import DayTabs from './DayTabs.jsx';
import DayTimeline from './DayTimeline.jsx';
import DeleteTripSheet from './DeleteTripSheet.jsx';
import NewTripSheet from './NewTripSheet.jsx';
import OfflineSheet from './OfflineSheet.jsx';
import PrepBar from './PrepBar.jsx';
import PrepItemSheet from './PrepItemSheet.jsx';
import ShareSheet from './ShareSheet.jsx';
import ThemeSheet from './ThemeSheet.jsx';
import TripBar from './TripBar.jsx';
import TripListSheet from './TripListSheet.jsx';
import TripSheet from './TripSheet.jsx';
import styles from './TripPage.module.css';

const BookingModal = lazy(() => import('../booking/BookingModal.jsx'));

/** 여행이 없어도 열 수 있는 창. */
const NO_TRIP_SHEETS = ['create', 'booking', 'share', 'backup'];

/** 예약 화면 파일을 받지 못했을 때. */
function BookingUnavailable({ onClose }) {
  return (
    <Modal
      title="예약 화면을 불러오지 못했습니다"
      subtitle="인터넷 연결을 확인하고 다시 시도해 주세요. 일정은 그대로 있습니다."
      onClose={onClose}
    >
      <ActionButton look="fill" onClick={() => window.location.reload()}>
        다시 시도
      </ActionButton>
    </Modal>
  );
}

/** 아직 담은 장소가 없을 때 시작하는 방법. */
function StartGuide({ hasTrip, onAdd, onBooking, onPaste, onBackup }) {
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
        {!hasTrip && (
          <>
            <Button onClick={onPaste}>복사한 일정 붙여넣기</Button>
            <Button onClick={onBackup}>백업 파일 불러오기</Button>
          </>
        )}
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
  const lodging = lodgingOn(activeTrip, day);
  const isSaved = offline.status === 'saved';
  const prep = usePrep(activeTrip?.id, {
    booking: Boolean(lodging),
    offline: isSaved && !hasMapFile(activeTrip?.cityId) ? '일정만 저장됨' : isSaved,
  });
  const [openedName, setOpened] = useState(null);
  // 다른 탭에서 여행을 지우면 여행이 있어야 하는 창은 닫는다.
  const opened = activeTrip || NO_TRIP_SHEETS.includes(openedName) ? openedName : null;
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
  const openLodging = lodging ? () => onShow(lodging, true) : open('booking');

  // 앱이 끝냈는지 아는 준비는 바로 그 창을 열고, 나머지는 방법을 먼저 보여준다.
  const openPrep = ({ id, scope }) => setOpened(scope === 'auto' ? id : `prep:${id}`);
  const prepItem = [...prep.todos, ...prep.dones].find(({ id }) => opened === `prep:${id}`);

  return (
    <>
      {activeTrip && (
        <TripBar onSettings={open('trip')} onTheme={open('theme')} onLodging={openLodging} />
      )}
      <div ref={pageRef} className={styles.page}>
        {isEmpty && !editing && (
          <StartGuide
            hasTrip={Boolean(activeTrip)}
            onAdd={activeTrip ? () => setEditing(true) : open('create')}
            onBooking={open('booking')}
            onPaste={open('share')}
            onBackup={open('backup')}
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
              {prep.todos.length > 0 && tripPhase(activeTrip, today) === 'before' && (
                <PrepBar todos={prep.todos} onOpen={open('trip')} />
              )}
              {day && <DayTimeline key={day.id} trip={activeTrip} day={day} onShow={onShow} />}
            </div>
          </>
        )}
      </div>

      {opened === 'theme' && <ThemeSheet tripId={activeTrip.id} onClose={close} />}
      {opened === 'trip' && (
        <TripSheet
          trip={activeTrip}
          prep={prep}
          onPrep={openPrep}
          onShare={open('share')}
          onBackup={open('backup')}
          onTrips={open('trips')}
          onCreate={open('create')}
          onDelete={open('delete')}
          onClose={close}
        />
      )}
      {prepItem && (
        <PrepItemSheet
          item={prepItem}
          done={prep.dones.includes(prepItem)}
          trip={activeTrip}
          profile={arrival.profile}
          onToggle={() => {
            prep.toggle(prepItem);
            setOpened('trip');
          }}
          onArrival={(startEditing) => setOpened(startEditing ? 'profile' : 'arrival')}
          onBack={open('trip')}
          onClose={close}
        />
      )}
      {opened === 'offline' && (
        <OfflineSheet trip={activeTrip} offline={offline} onClose={open('trip')} />
      )}
      {(opened === 'arrival' || opened === 'profile') && (
        <ArrivalSheet
          trip={activeTrip}
          arrival={arrival}
          startEditing={opened === 'profile'}
          onBooking={open('booking')}
          onClose={open('prep:arrival')}
        />
      )}
      {opened === 'share' && (
        <ShareSheet trip={activeTrip} onBack={activeTrip ? open('trip') : undefined} onClose={close} />
      )}
      {opened === 'backup' && (
        <BackupSheet onBack={activeTrip ? open('trip') : undefined} onClose={close} />
      )}
      {opened === 'trips' && <TripListSheet onBack={open('trip')} onClose={close} />}
      {opened === 'delete' && (
        <DeleteTripSheet trip={activeTrip} onBack={open('trip')} onClose={close} />
      )}
      {opened === 'create' && <NewTripSheet onClose={close} onBooking={open('booking')} />}
      {opened === 'booking' && (
        <ErrorBoundary fallback={<BookingUnavailable onClose={close} />}>
          <Suspense fallback={null}>
            <BookingModal onClose={close} />
          </Suspense>
        </ErrorBoundary>
      )}
    </>
  );
}
