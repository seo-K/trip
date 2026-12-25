/** Returns today's date as `YYYY-MM-DD` in local time (not UTC, unlike toISOString). */
export function todayISO() {
  return toISODate(new Date());
}

/** Formats a Date as a local-time `YYYY-MM-DD` string. */
export function toISODate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/** `2026-08-13` -> `2026년 8월 13일 (목)`. Returns '' for empty input. */
export function formatKoreanDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const weekday = ['일', '월', '화', '수', '목', '금', '토'][new Date(y, m - 1, d).getDay()];
  return `${y}년 ${m}월 ${d}일 (${weekday})`;
}

/** Short form: `8/13 (목)`. */
export function formatShortDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  const weekday = ['일', '월', '화', '수', '목', '금', '토'][new Date(y, m - 1, d).getDay()];
  return `${m}/${d} (${weekday})`;
}

/** Adds `days` to an ISO date string, returning a new ISO date string. */
export function addDays(iso, days) {
  if (!iso) return null;
  const [y, m, d] = iso.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + days);
  return toISODate(date);
}

const WEEKDAYS = '일월화수목금토';

function toDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** `14 목`. 날짜 버튼처럼 좁은 곳에 쓴다. */
export function formatDayTab(iso) {
  if (!iso) return '';
  const date = toDate(iso);
  return `${date.getDate()} ${WEEKDAYS[date.getDay()]}`;
}

/** `14일 목요일` */
export function formatDayTitle(iso) {
  if (!iso) return '';
  const date = toDate(iso);
  return `${date.getDate()}일 ${WEEKDAYS[date.getDay()]}요일`;
}

/** `2027년 1월 14일 – 15일`. 달이나 해가 바뀌면 끝 날짜에도 적는다. */
export function formatDateRange(startIso, endIso) {
  if (!startIso) return '';
  const [start, end] = [toDate(startIso), toDate(endIso ?? startIso)];
  const year = (date) => `${date.getFullYear()}년`;
  const month = (date) => `${date.getMonth() + 1}월`;
  const day = (date) => `${date.getDate()}일`;
  const first = `${year(start)} ${month(start)} ${day(start)}`;
  if (startIso === endIso || !endIso) return first;
  const sameYear = start.getFullYear() === end.getFullYear();
  const sameMonth = sameYear && start.getMonth() === end.getMonth();
  const last = [!sameYear && year(end), !sameMonth && month(end), day(end)].filter(Boolean).join(' ');
  return `${first} – ${last}`;
}

/** 두 날짜 사이의 날 수. */
export function daysBetween(fromIso, toIso) {
  return Math.round((toDate(toIso) - toDate(fromIso)) / 86_400_000);
}

/** 요일 번호. 0이 일요일이다. */
export function weekdayOf(iso) {
  return toDate(iso).getDay();
}

/** `목` */
export function formatWeekday(iso) {
  return WEEKDAYS[weekdayOf(iso)];
}

/** `1.15 금 – 1.17 일`. 하루면 첫날만 적고, 날짜가 없으면 `날짜 미정`이다. */
export function formatTripDates(startIso, endIso) {
  const format = (iso) => `${toDate(iso).getMonth() + 1}.${formatDayTab(iso)}`;
  if (!startIso) return '날짜 미정';
  return !endIso || startIso === endIso ? format(startIso) : `${format(startIso)} – ${format(endIso)}`;
}
