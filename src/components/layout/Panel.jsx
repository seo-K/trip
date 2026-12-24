import styles from './Panel.module.css';

/** 사이드바 본문. 내용만 스크롤되고 footer는 아래에 고정된다. */
export default function Panel({ children, footer }) {
  return (
    <>
      <div className={styles.scroll} data-list>{children}</div>
      {footer && <footer className={styles.footer} data-list>{footer}</footer>}
    </>
  );
}
