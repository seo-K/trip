import { useEffect, useRef, useState } from 'react';
import ActionButton from '../ui/ActionButton.jsx';
import styles from './ProfileForm.module.css';

const upper = (value) => value.toUpperCase();

const FIELDS = [
  { id: 'surname', label: '성 (여권 영문)', placeholder: 'HONG', format: upper, autoCapitalize: 'characters' },
  { id: 'givenName', label: '이름 (여권 영문)', placeholder: 'GILDONG', format: upper, autoCapitalize: 'characters' },
  { id: 'sex', label: '성별', options: ['남', '여'] },
  { id: 'birthDate', label: '생년월일', type: 'date' },
  { id: 'passportNo', label: '여권 번호', placeholder: 'M000A0000', format: upper, autoCapitalize: 'characters' },
  { id: 'phone', label: '전화번호', type: 'tel', placeholder: '01000000000' },
  { id: 'email', label: '이메일', type: 'email', placeholder: 'name@example.com' },
  { id: 'birthCountry', label: '출생 국가' },
  { id: 'birthCity', label: '출생 도시', placeholder: 'SEOUL' },
  { id: 'recentCountries', label: '최근 2년 방문 국가', placeholder: '일본, 베트남' },
];

function ProfileField({ field, value, onChange, inputRef }) {
  const { id, label, options, format = (text) => text, ...input } = field;
  const shared = {
    ref: inputRef,
    className: styles.input,
    value,
    onChange: (event) => onChange({ [id]: format(event.target.value) }),
  };

  return (
    <label className={styles.field}>
      {label}
      {options ? (
        <select {...shared}>
          <option value="">고르기</option>
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
      ) : (
        <input autoComplete="off" spellCheck={false} {...input} {...shared} />
      )}
    </label>
  );
}

const trimAll = (draft) =>
  Object.fromEntries(Object.entries(draft).map(([key, value]) => [key, value.trim()]));

/** 여권 정보와 연락처. 이 기기에만 저장한다. */
export default function ProfileForm({ arrival, focusId, onDone }) {
  const [draft, setDraft] = useState(arrival.profile);
  const [failed, setFailed] = useState(false);
  const focusRef = useRef(null);

  useEffect(() => focusRef.current?.focus(), []);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (arrival.save(trimAll(draft))) onDone();
    else setFailed(true);
  };

  const handleClear = () => {
    if (!window.confirm('저장한 내 정보를 지울까요?')) return;
    arrival.clear();
    onDone();
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit} autoComplete="off">
      <p className={styles.note}>이 기기에만 저장됩니다. 서버로 보내지 않습니다.</p>
      {FIELDS.map((field) => (
        <ProfileField
          key={field.id}
          field={field}
          value={draft[field.id]}
          onChange={(patch) => setDraft((current) => ({ ...current, ...patch }))}
          inputRef={field.id === focusId ? focusRef : undefined}
        />
      ))}
      {arrival.filled && (
        <ActionButton look="plain" onClick={handleClear}>
          내 정보 지우기
        </ActionButton>
      )}
      <div className={styles.submit}>
        {failed && <p role="alert">저장하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.</p>}
        <ActionButton look="fill" type="submit">
          저장
        </ActionButton>
      </div>
    </form>
  );
}
