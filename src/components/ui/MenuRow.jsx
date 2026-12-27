import Icon from './Icon.jsx';
import styles from './MenuRow.module.css';

/**
 * 창 안의 메뉴 한 줄.
 *
 * @param {{icon: string, name: string, note?: string, side?: string, opens?: boolean, disabled?: boolean, onClick: () => void}} props
 *   note: 이름 아래에 붙이는 한 줄 설명
 *   opens: 다른 창을 여는 줄이면 화살표를 붙인다
 */
export default function MenuRow({ icon, name, note, side, opens = false, ...rest }) {
  return (
    <li>
      <button type="button" className={styles['menu-row']} {...rest}>
        <Icon name={icon} size={22} />
        <span className={styles['menu-row__name']}>
          {name}
          {note && <span className={styles['menu-row__note']}>{note}</span>}
        </span>
        {side && <span className={styles['menu-row__side']}>{side}</span>}
        {opens && <Icon name="forward" size={18} weight={2.2} />}
      </button>
    </li>
  );
}
