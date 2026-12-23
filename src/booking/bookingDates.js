import { addDays } from '../utils/date.js';

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const MONTH = `(${MONTHS.join('|')})[a-z]*\\.?`;
const WEEKDAYS = [/일|周日|周天|星期日|sun/i, /월|周一|星期一|mon/i, /화|周二|星期二|tue/i, /수|周三|星期三|wed/i, /목|周四|星期四|thu/i, /금|周五|星期五|fri/i, /토|周六|星期六|sat/i];
const WEEKDAY = '(?:\\s*[(,]?\\s*(?:(?:周|星期)[一二三四五六日天]|[일월화수목금토](?=\\s*(?:\\)|요일|$|\\s))))?';

/** 앞에 있는 형식부터 찾고, 이미 읽은 글자는 다시 읽지 않는다. */
const FORMATS = [
  { regex: /(20\d{2})\s*[년年./-]\s*(\d{1,2})\s*[월月./-]\s*(\d{1,2})(?!\d)/g, read: ([, y, m, d]) => [y, m, d] },
  { regex: new RegExp(`(?<!\\d)(\\d{1,2})\\s*${MONTH},?\\s*(20\\d{2}|\\d{2}(?!\\d|:))`, 'gi'), read: ([, d, m, y]) => [y, m, d] },
  { regex: new RegExp(`${MONTH}\\s*(\\d{1,2})(?:st|nd|rd|th)?,?\\s*(20\\d{2})`, 'gi'), read: ([, m, d, y]) => [y, m, d] },
  { regex: /(?<![\d.])(\d{2})[./-](\d{2})[./-](\d{2})(?![\d.])/g, read: ([, y, m, d]) => [y, m, d] },
  { regex: new RegExp(`(?<!\\d)(\\d{1,2})\\s*[월月]\\s*(\\d{1,2})\\s*[일日号]?${WEEKDAY}`, 'g'), read: ([, m, d]) => [null, m, d] },
  { regex: new RegExp(`(?<![a-z])${MONTH}\\s*(\\d{1,2})(?![\\d:])`, 'gi'), read: ([, m, d]) => [null, m, d] },
  { regex: new RegExp(`(?<![a-z\\d])(\\d{1,2})\\s*${MONTH}(?![a-z])`, 'gi'), read: ([, d, m]) => [null, m, d] },
  { regex: /(?<![\d./-])(\d{1,2})[./](\d{1,2})(?=\s*\(?\s*[일월화수목금토]\s*\)?)/g, read: ([, m, d]) => [null, m, d] },
  { regex: /(?<=[~∼–—]\s*)(\d{1,2})[./-](\d{1,2})(?![\d./-])/g, read: ([, m, d]) => [null, m, d] },
];

const pad = (value) => String(value).padStart(2, '0');

function toISO(year, month, day) {
  const date = new Date(year, month - 1, day);
  if (date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return `${year}-${pad(month)}-${pad(day)}`;
}

function readMonth(value) {
  const index = MONTHS.indexOf(value.slice(0, 3).toLowerCase());
  return index >= 0 ? index + 1 : Number(value);
}

/** 연도가 없는 날짜는 요일이 맞는 해, 요일도 없으면 앞으로 다가올 날로 본다. */
function guessYear(month, day, around, today) {
  const thisYear = Number(today.slice(0, 4));
  const weekday = WEEKDAYS.findIndex((pattern) => pattern.test(around));
  if (weekday >= 0) {
    const match = [thisYear, thisYear + 1, thisYear - 1].find(
      (year) => new Date(year, month - 1, day).getDay() === weekday,
    );
    if (match) return match;
  }
  const recent = addDays(today, -30);
  return toISO(thisYear, month, day) >= recent ? thisYear : thisYear + 1;
}

/**
 * 글에서 날짜를 모두 찾아 나온 순서대로 돌려준다.
 * @returns {{index: number, end: number, iso: string}[]}
 */
export function findDates(text, today) {
  const found = [];
  let rest = text;

  for (const { regex, read } of FORMATS) {
    rest = rest.replace(regex, (...args) => {
      const [whole] = args;
      const index = args.find((arg) => typeof arg === 'number');
      const [year, rawMonth, rawDay] = read(args);
      const month = readMonth(rawMonth);
      const day = Number(rawDay);
      if (month < 1 || month > 12 || day < 1 || day > 31) return whole;
      found.push({ index, end: index + whole.length, year: year && Number(year), month, day });
      return ' '.repeat(whole.length);
    });
  }

  found.sort((a, b) => a.index - b.index);
  let lastYear = null;
  return found.flatMap(({ index, end, year, month, day }) => {
    const around = text.slice(index, end).replace(/\d+\s*[월月]\s*\d+\s*[일日号]?/, '') + text.slice(end, end + 6).split('\n')[0];
    const fullYear = year ? (year < 100 ? 2000 + year : year) : (lastYear ?? guessYear(month, day, around, today));
    if (year) lastYear = fullYear;
    const iso = toISO(fullYear, month, day);
    return iso ? [{ index, end, iso }] : [];
  });
}
