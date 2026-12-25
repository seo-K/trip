import ActionButton from './ActionButton.jsx';
import styles from './ErrorScreen.module.css';

/** 앱 전체를 그리지 못했을 때 흰 화면 대신 보여준다. */
export default function ErrorScreen() {
  return (
    <main className={styles['error-screen']}>
      <h1 className={styles['error-screen__title']}>화면을 불러오지 못했습니다</h1>
      <p className={styles['error-screen__text']}>저장된 일정은 이 기기에 그대로 있습니다.</p>
      <ActionButton look="fill" onClick={() => window.location.reload()}>
        다시 시도
      </ActionButton>
    </main>
  );
}
