import { buildLocalText } from '../../utils/amapLinks.js';
import { useDialog } from '../../utils/useDialog.js';
import CopyButton from '../ui/CopyButton.jsx';
import Icon from '../ui/Icon.jsx';
import styles from './DriverCard.module.css';

const CARD_WIDTH = 324;

/** 다섯 글자까지는 한 줄, 더 길면 두 줄에 꽉 차는 크기. */
function nameSize(name) {
  const perLine = name.length > 5 ? Math.ceil(name.length / 2) : name.length;
  const size = Math.max(36, Math.min(92, Math.floor(CARD_WIDTH / perLine)));
  return `min(${size}px, ${((size / 390) * 100).toFixed(1)}vw)`;
}

/** 기사에게 보여주는 화면. 이름과 주소만 크게 적는다. */
export default function DriverCard({ spot, color, onClose }) {
  const dialogRef = useDialog(onClose);
  const name = spot.nameLocal || spot.name;
  const address = spot.addressLocal || spot.address;

  return (
    <section
      ref={dialogRef}
      className={styles.card}
      style={{ background: color }}
      role="dialog"
      aria-modal="true"
      aria-label="기사에게 보여주는 화면"
      tabIndex={-1}
    >
      <div className={styles.frame}>
        <header className={styles.header}>
          <h2>{spot.name}</h2>
          <button type="button" className={styles.close} onClick={onClose} aria-label="닫기">
            <Icon name="close" size={28} weight={2.4} />
          </button>
        </header>
        <div className={styles.body} lang="zh-CN">
          <p className={styles.please}>师傅，请带我去这里</p>
          <p className={styles.name} style={{ fontSize: nameSize(name) }}>
            {name}
          </p>
          {address && address !== name && <p className={styles.address}>{address}</p>}
        </div>
        <CopyButton text={buildLocalText(spot)} label="중국어 복사" />
      </div>
    </section>
  );
}
