/**
 * 여행마다 고르는 색 테마. 빨강과 파랑 계열은 쓰지 않는다.
 *
 * @typedef {Object} Theme
 * @property {string} id
 * @property {string} name
 * @property {string} fill    넓은 바탕 (다음 장소, 주 버튼)
 * @property {string} second  보조 바탕 (숙소, 택시)
 * @property {string} tone    선과 테두리
 * @property {string} main    흰 바탕 위의 강조 글자
 * @property {string} strong  연한 바탕 위의 강조 글자
 * @property {string} soft    아주 연한 바탕
 * @property {string} ink     본문 글자
 * @property {string} muted   보조 글자
 * @property {string} line    테두리
 * @property {string} hair    구분선, 비활성 바탕
 * @property {string[]} days  날짜별 바탕. 여섯째 날 다음은 처음부터 반복한다.
 * @property {string[]} tones 날짜별 선
 */

/** @type {Theme[]} */
export const THEMES = [
  {
    id: 'green',
    name: '연두',
    fill: '#d3e8cf',
    second: '#faebb8',
    tone: '#8dbb86',
    main: '#4a7046',
    strong: '#456841',
    soft: '#f0f7ed',
    ink: '#39433a',
    muted: '#606a60',
    line: '#d9e0d5',
    hair: '#eff3ec',
    days: ['#d3e8cf', '#faebb8', '#f8dcc2', '#e4dfd3', '#c9e8dc', '#e3e6b4'],
    tones: ['#8dbb86', '#dcbb4e', '#dda673', '#b3a88e', '#74bba0', '#adb455'],
  },
  {
    id: 'apricot',
    name: '살구',
    fill: '#fbdcb8',
    second: '#d5e2c8',
    tone: '#dfa75f',
    main: '#865a1c',
    strong: '#7a5118',
    soft: '#fef4e7',
    ink: '#463d32',
    muted: '#646259',
    line: '#e8dfd2',
    hair: '#f7f1e8',
    days: ['#fbdcb8', '#d5e2c8', '#e0d7f0', '#c9e8dc', '#e3e6b4', '#e4dfd3'],
    tones: ['#dfa75f', '#9bb583', '#ab98cf', '#74bba0', '#adb455', '#b3a88e'],
  },
  {
    id: 'lavender',
    name: '라벤더',
    fill: '#e0d7f0',
    second: '#faebb8',
    tone: '#ab98cf',
    main: '#665389',
    strong: '#5f4d80',
    soft: '#f6f2fb',
    ink: '#3f3a49',
    muted: '#646259',
    line: '#dfdae6',
    hair: '#f3f0f6',
    days: ['#e0d7f0', '#faebb8', '#c9e8dc', '#e4dfd3', '#e3e6b4', '#f8dcc2'],
    tones: ['#ab98cf', '#dcbb4e', '#74bba0', '#b3a88e', '#adb455', '#dda673'],
  },
  {
    id: 'mint',
    name: '민트',
    fill: '#c6eadb',
    second: '#fbdcb8',
    tone: '#74bba0',
    main: '#2f6f57',
    strong: '#2c6751',
    soft: '#ecf8f3',
    ink: '#36433d',
    muted: '#646259',
    line: '#d5e2dc',
    hair: '#edf4f0',
    days: ['#c6eadb', '#fbdcb8', '#e0d7f0', '#e4dfd3', '#e3e6b4', '#faebb8'],
    tones: ['#74bba0', '#dfa75f', '#ab98cf', '#b3a88e', '#adb455', '#dcbb4e'],
  },
  {
    id: 'milktea',
    name: '밀크티',
    fill: '#ebdcc8',
    second: '#faebb8',
    tone: '#bd9f78',
    main: '#765835',
    strong: '#6d5130',
    soft: '#f9f4ed',
    ink: '#453c32',
    muted: '#646259',
    line: '#e4dbce',
    hair: '#f5f0e9',
    days: ['#ebdcc8', '#faebb8', '#c9e8dc', '#e0d7f0', '#e3e6b4', '#e4dfd3'],
    tones: ['#bd9f78', '#dcbb4e', '#74bba0', '#ab98cf', '#adb455', '#b3a88e'],
  },
  {
    id: 'pistachio',
    name: '피스타치오',
    fill: '#dfe6ae',
    second: '#ebdcc8',
    tone: '#adb455',
    main: '#5f6420',
    strong: '#595e1e',
    soft: '#f7f9e6',
    ink: '#3f412f',
    muted: '#646259',
    line: '#dfe1cd',
    hair: '#f2f3e7',
    days: ['#dfe6ae', '#ebdcc8', '#c9e8dc', '#e0d7f0', '#faebb8', '#e4dfd3'],
    tones: ['#adb455', '#bd9f78', '#74bba0', '#ab98cf', '#dcbb4e', '#b3a88e'],
  },
  {
    id: 'lemon',
    name: '레몬',
    fill: '#fdf0a0',
    second: '#e6e6e1',
    tone: '#dcc23c',
    main: '#6e5f10',
    strong: '#655710',
    soft: '#fefae0',
    ink: '#3d3c36',
    muted: '#646259',
    line: '#e2e1da',
    hair: '#f3f3ef',
    days: ['#fdf0a0', '#e6e6e1', '#f8dcc2', '#e3e6b4', '#c9e8dc', '#e0d7f0'],
    tones: ['#dcc23c', '#a9a99f', '#dda673', '#adb455', '#74bba0', '#ab98cf'],
  },
  {
    id: 'butter',
    name: '버터',
    fill: '#fbe9ae',
    second: '#cdeadc',
    tone: '#dcb846',
    main: '#7a6118',
    strong: '#705816',
    soft: '#fdf7e2',
    ink: '#454034',
    muted: '#6a6455',
    line: '#e5dfcd',
    hair: '#f5f1e5',
    days: ['#fbe9ae', '#cdeadc', '#f8dcc2', '#d9e7c4', '#e4dfd3', '#e3e6b4'],
    tones: ['#dcb846', '#74bba0', '#dda673', '#96b56b', '#b3a88e', '#adb455'],
  },
];

/** 지도 핀의 진한 색. 연한 날짜 색만으로는 밝은 지도에 묻혀, 같은 색조를 어둡게 쓴다. */
const DEEP_TONES = {
  '#8dbb86': '#3d7236',
  '#dcbb4e': '#786106',
  '#dda673': '#8f5304',
  '#b3a88e': '#6e6245',
  '#74bba0': '#0a7558',
  '#adb455': '#646903',
  '#dfa75f': '#885701',
  '#9bb583': '#526d34',
  '#ab98cf': '#6c5592',
  '#bd9f78': '#7d5c2e',
  '#dcc23c': '#736306',
  '#a9a99f': '#646459',
  '#dcb846': '#786005',
  '#96b56b': '#4f7007',
};

/** 테마를 고르지 않은 여행의 색. 적지 않은 도시는 첫 테마를 쓴다. */
const CITY_THEMES = { qingdao: 'butter' };

const byId = (id) => THEMES.find((theme) => theme.id === id);

/** @returns {Theme} */
export function getTheme(themeId, cityId) {
  return byId(themeId) ?? byId(CITY_THEMES[cityId]) ?? THEMES[0];
}

const COLOR_KEYS = ['fill', 'second', 'tone', 'main', 'strong', 'soft', 'ink', 'muted', 'line', 'hair'];
const DAY_COUNT = THEMES[0].days.length;

/** 테마를 CSS 변수로 바꾼다. */
export function themeVars(theme) {
  return Object.fromEntries([
    ...COLOR_KEYS.map((key) => [`--theme-${key}`, theme[key]]),
    ...theme.days.map((color, i) => [`--day-fill-${i + 1}`, color]),
    ...theme.tones.map((color, i) => [`--day-tone-${i + 1}`, color]),
    ...theme.tones.map((color, i) => [`--day-deep-${i + 1}`, DEEP_TONES[color]]),
  ]);
}

/** 날짜별 색의 CSS 변수. */
export const dayFill = (dayIndex = 0) => `var(--day-fill-${(dayIndex % DAY_COUNT) + 1})`;
export const dayTone = (dayIndex = 0) => `var(--day-tone-${(dayIndex % DAY_COUNT) + 1})`;
export const dayDeep = (dayIndex = 0) => `var(--day-deep-${(dayIndex % DAY_COUNT) + 1})`;
