import { useState } from 'react';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import styles from './SettingsModal.module.css';

const CONSOLE_URL = 'https://console.amap.com/dev/key/app';

const SOURCE_TEXT = {
  saved: '현재 이 브라우저에 저장된 키를 사용 중입니다.',
  env: '현재 .env 파일의 키를 사용 중입니다.',
  deployed: '현재 사이트에 등록된 키를 사용 중입니다. 따로 입력하지 않아도 됩니다.',
  none: '아직 설정된 키가 없습니다.',
};

export default function SettingsModal() {
  const { credentials, savedKeys, closeSettings, saveKeys, resetKeys } = useSettings();
  const source = credentials?.source ?? 'none';

  const [form, setForm] = useState(savedKeys);
  const [error, setError] = useState('');

  const update = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.key.trim() || !form.securityCode.trim()) {
      setError('Web API 키와 보안 키를 모두 입력해 주세요.');
      return;
    }
    // Saving reloads the page — the Amap SDK can only be initialised once per document.
    saveKeys(form);
  };

  return (
    <Modal
      title="Amap 지도 키 설정"
      subtitle="고덕 지도(Amap)를 표시하려면 API 키가 필요합니다. 키는 이 브라우저에만 저장됩니다."
      onClose={closeSettings}
    >
      <form className={styles.form} onSubmit={handleSubmit}>
        <div className={styles.notice}>
          <strong className={styles.noticeTitle}>키 발급 방법</strong>
          <ol className={styles.steps}>
            <li>
              <a className={styles.link} href={CONSOLE_URL} target="_blank" rel="noreferrer">
                Amap 개발자 콘솔
              </a>
              에서 애플리케이션을 만듭니다.
            </li>
            <li>서비스 플랫폼을 <strong>Web端(JS API)</strong>로 선택합니다.</li>
            <li>발급된 Key와 안전 키(securityJsCode)를 아래에 붙여넣습니다.</li>
          </ol>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="amap-key">
            Web API 키 (key)
          </label>
          <input
            id="amap-key"
            className={styles.input}
            value={form.key}
            onChange={update('key')}
            placeholder="예: 1a2b3c4d5e6f..."
            autoComplete="off"
            spellCheck={false}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="amap-security">
            보안 키 (securityJsCode)
          </label>
          <input
            id="amap-security"
            className={styles.input}
            value={form.securityCode}
            onChange={update('securityCode')}
            placeholder="예: 9z8y7x6w..."
            autoComplete="off"
            spellCheck={false}
          />
          <p className={styles.hint}>
            JS API v2.0은 보안 키가 있어야 검색·주소 변환 서비스가 동작합니다.
          </p>
        </div>

        {error && <p style={{ color: 'var(--color-danger)', fontSize: 'var(--text-sm)' }}>{error}</p>}

        <div className={styles.notice}>
          <strong className={styles.noticeTitle}>보안 안내</strong>
          여기에 입력한 보안 키는 이 브라우저에만 저장되고 개발자 도구로 볼 수 있습니다. 함께 쓰는
          컴퓨터에서는 저장하지 않는 것이 좋습니다.
        </div>

        <p className={styles.source}>
          {SOURCE_TEXT[source]}
        </p>

        <div className={`${styles.actions} ${source === 'saved' ? styles.actionsSpread : ''}`}>
          {source === 'saved' && (
            <Button variant="danger" size="sm" onClick={resetKeys}>
              저장한 키 지우기
            </Button>
          )}
          <div className={styles.actions}>
            <Button variant="ghost" onClick={closeSettings}>
              취소
            </Button>
            <Button variant="primary" type="submit">
              저장하고 새로고침
            </Button>
          </div>
        </div>

        <p className={styles.hint}>
          키를 바꾸면 지도를 다시 불러오기 위해 페이지가 새로고침됩니다.
        </p>
      </form>
    </Modal>
  );
}
