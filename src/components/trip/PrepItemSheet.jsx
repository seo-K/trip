import { summarizeArrival } from '../../arrival/arrivalSummary.js';
import { amapStoreUrl } from '../../utils/device.js';
import ActionButton from '../ui/ActionButton.jsx';
import Icon from '../ui/Icon.jsx';
import Sheet from '../ui/Sheet.jsx';
import SheetHeader from '../ui/SheetHeader.jsx';
import styles from './PrepItemSheet.module.css';

function Steps({ steps }) {
  return (
    <ol className={styles.steps}>
      {steps.map((step) => (
        <li key={step}>{step}</li>
      ))}
    </ol>
  );
}

function Names({ title, names, filled = false }) {
  if (names.length === 0) return null;
  return (
    <section className={styles.group}>
      <h3>{title}</h3>
      <ul className={`${styles.names} ${filled ? styles.filled : ''}`}>
        {names.map((name) => (
          <li key={name}>
            {filled && <Icon name="check" size={16} weight={2.8} />}
            {name}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** 입국신고서에서 채워진 것과 남은 것. */
function ArrivalNames({ summary }) {
  return (
    <>
      <Names title="채워진 내용" names={summary.filled} filled />
      <Names title="항공권과 숙소를 넣으면 채워짐" names={summary.booking} />
      <Names title="직접 넣기" names={summary.mine} />
    </>
  );
}

/**
 * 출발 준비 하나를 끝내는 방법. 앱이 알 수 없는 일이라 끝냈는지는 직접 표시한다.
 *
 * @param {{item: import('../../prep/prepItems.js').PrepItem, done: boolean, trip: object, profile: object, onToggle: () => void, onArrival: (startEditing: boolean) => void, onBack: () => void, onClose: () => void}} props
 */
export default function PrepItemSheet({ item, done, trip, profile, onToggle, onArrival, onBack, onClose }) {
  const summary = item.id === 'arrival' ? summarizeArrival(trip, profile) : null;
  const needsProfile = summary?.mine.length > 0;

  return (
    <Sheet label={item.name} onClose={onClose}>
      <SheetHeader title={item.name} onBack={onBack} />
      <div className={styles.body}>
        {summary ? <ArrivalNames summary={summary} /> : <Steps steps={item.steps} />}
      </div>
      <div className={styles.actions}>
        {summary && (
          <ActionButton look="soft" onClick={() => onArrival(needsProfile)}>
            {needsProfile ? '여권 정보 넣기' : '신고서 보기'}
          </ActionButton>
        )}
        {item.id === 'amap' && (
          <ActionButton look="soft" href={amapStoreUrl()}>
            앱 받기
          </ActionButton>
        )}
        <ActionButton look="fill" onClick={onToggle}>
          {done ? '완료 취소' : '준비 완료'}
        </ActionButton>
      </div>
    </Sheet>
  );
}
