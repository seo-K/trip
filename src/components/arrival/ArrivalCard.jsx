import { useState } from 'react';
import { arrivalCardUrl, buildArrivalCard } from '../../arrival/arrivalCard.js';
import { phoneSystem } from '../../utils/device.js';
import { useCopy } from '../../utils/useCopy.js';
import ActionButton from '../ui/ActionButton.jsx';
import Icon from '../ui/Icon.jsx';
import styles from './ArrivalCard.module.css';

const HINTS = { idle: '', copied: '복사됨', failed: '복사 실패' };

function Label({ field }) {
  return <span className={styles.label}>{field.label}</span>;
}

/** 누르면 복사되는 칸. 한 번 복사한 칸에는 표시가 남는다. */
function CopyCell({ field }) {
  const { state, copy } = useCopy(field.value);
  const [used, setUsed] = useState(false);

  const handleClick = async () => {
    if (await copy()) setUsed(true);
  };

  return (
    <button type="button" className={`${styles.cell} ${styles.copy}`} onClick={handleClick}>
      <Label field={field} />
      <span className={styles.value}>{field.value}</span>
      <span className={styles.hint} role="status">
        {HINTS[state]}
        {state === 'idle' && used && <Icon name="check" size={16} weight={3} />}
      </span>
    </button>
  );
}

function EmptyCell({ field, onFill }) {
  return (
    <button type="button" className={`${styles.cell} ${styles.empty}`} onClick={onFill}>
      <Label field={field} />
      <span className={styles.todo}>{field.from === 'trip' ? '일정에 넣기' : '적기'}</span>
    </button>
  );
}

/** 사이트에서 고르는 칸. 복사할 것이 없어 고를 답만 표시한다. */
function ChoiceCell({ field }) {
  return (
    <div className={styles.cell}>
      <Label field={field} />
      <span className={styles.options}>
        {field.options.map((option) => (
          <span key={option} className={option === field.value ? styles.picked : styles.option}>
            <span className={styles.box}>
              {option === field.value && <Icon name="check" size={14} weight={3.5} />}
            </span>
            {option}
            {option === field.value && <span className={styles.srOnly}> 선택</span>}
          </span>
        ))}
      </span>
    </div>
  );
}

function Cell({ field, onFill }) {
  if (!field.value) return <EmptyCell field={field} onFill={onFill} />;
  return field.options ? <ChoiceCell field={field} /> : <CopyCell field={field} />;
}

/**
 * 입국신고서 모양 위에 적을 내용을 채워 보여준다.
 *
 * @param {{trip: object, profile: object, onEdit: (fieldId: string) => void, onBooking: () => void}} props
 */
export default function ArrivalCard({ trip, profile, onEdit, onBooking }) {
  const sections = buildArrivalCard(trip, profile);

  return (
    <>
      <p className={styles.guide}>칸을 누르면 복사됩니다. 국가, 도시, 통상구는 사이트에서 검색할 때 붙여넣으세요.</p>
      <article className={styles.paper} aria-label="입국신고서 작성 예시">
        <header className={styles.paperTitle}>
          <strong lang="zh-CN">外国人入境卡</strong>
          <span lang="en">ARRIVAL CARD</span>
        </header>
        {sections.map(({ title, fields }, index) => (
          <section key={title}>
            <h3 className={styles.sectionTitle}>
              {index + 1}. {title}
            </h3>
            <ul className={styles.grid}>
              {fields.map((field) => (
                <li key={field.id} className={field.wide ? styles.wide : ''}>
                  <Cell
                    field={field}
                    onFill={field.from === 'trip' ? onBooking : () => onEdit(field.id)}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </article>
      <p className={styles.note}>
        관광, 무비자 기준입니다. 여권 분실, 다른 국적, 초청인, 동행인 질문은 사이트에서 직접 답해 주세요.
      </p>
      <div className={styles.actions}>
        <ActionButton look="soft" onClick={() => onEdit('')}>
          내 정보 고치기
        </ActionButton>
        <ActionButton look="fill" href={arrivalCardUrl(phoneSystem() !== null)}>
          신고서 쓰러 가기
        </ActionButton>
      </div>
    </>
  );
}
