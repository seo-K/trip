import { useState } from 'react';
import Modal from '../ui/Modal.jsx';
import Button from '../ui/Button.jsx';
import { useSettings } from '../../context/SettingsContext.jsx';
import styles from './SettingsModal.module.css';

const CONSOLE_URL = 'https://console.amap.com/dev/key/app';

export default function SettingsModal({ dismissible = true }) {
  const { key, securityCode, source, envKeyPresent, closeSettings, saveKeys, resetKeys } =
    useSettings();

  const [form, setForm] = useState({ key, securityCode });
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
      onClose={dismissible ? closeSettings : undefined}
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
          브라우저에서 사용하는 보안 키는 개발자 도구로 확인할 수 있습니다. 공개 서비스로
          배포한다면 Amap이 권장하는 백엔드 프록시(serviceHost) 방식을 사용하세요. 개인용으로
          쓰는 경우에는 이대로 두어도 괜찮습니다.
        </div>

        <p className={styles.source}>
          {source === 'localStorage' && '현재 이 브라우저에 저장된 키를 사용 중입니다.'}
          {source === 'env' && '현재 .env 파일의 키를 사용 중입니다.'}
          {source === 'none' && '아직 설정된 키가 없습니다.'}
        </p>

        <div className={`${styles.actions} ${envKeyPresent ? styles.actionsSpread : ''}`}>
          {envKeyPresent && source === 'localStorage' && (
            <Button variant="danger" size="sm" onClick={resetKeys}>
              .env 값으로 되돌리기
            </Button>
          )}
          <div className={styles.actions}>
            {dismissible && (
              <Button variant="ghost" onClick={closeSettings}>
                취소
              </Button>
            )}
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
