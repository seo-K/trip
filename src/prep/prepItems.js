import { DEVICE } from './prepStore.js';

/**
 * 출발 전에 챙길 것.
 *
 * @typedef {Object} PrepItem
 * @property {string} id
 * @property {string} name
 * @property {string} icon
 * @property {string} todo       남았을 때 버튼 글자
 * @property {string} finished   끝냈을 때 글자
 * @property {'device'|'trip'|'auto'} scope  기기에 한 번, 여행마다 직접 표시하거나, 앱이 알아서 판단한다.
 * @property {string[]} [steps]  할 일
 */

/** @type {PrepItem[]} */
export const PREP_ITEMS = [
  {
    id: 'pay',
    name: '알리페이 카드 등록',
    icon: 'card',
    todo: '등록',
    finished: '등록함',
    scope: 'device',
    steps: ['알리페이 앱 가입하기', '여권으로 본인 인증하기', '해외 결제되는 카드 넣기'],
  },
  {
    id: 'sim',
    name: 'eSIM',
    icon: 'sim',
    todo: '준비',
    finished: '준비함',
    scope: 'trip',
    steps: ['중국용 eSIM 사기', '출발 전에 폰에 설치하기', '중국에 도착하면 켜기'],
  },
  {
    id: 'amap',
    name: '고덕지도 앱',
    icon: 'map',
    todo: '설치',
    finished: '설치함',
    scope: 'device',
    steps: ['택시와 길찾기가 이 앱으로 열립니다'],
  },
  { id: 'arrival', name: '입국신고서', icon: 'form', todo: '채우기', finished: '제출함', scope: 'trip' },
  { id: 'booking', name: '항공권과 숙소', icon: 'ticket', todo: '넣기', finished: '넣음', scope: 'auto' },
  { id: 'offline', name: '오프라인에서 보기', icon: 'save', todo: '저장 필요', finished: '저장됨', scope: 'auto' },
];

/**
 * 남은 것과 끝낸 것으로 나눈다.
 *
 * @param {{prep: Record<string, string[]>, tripId: string, auto: Record<string, boolean|string>}} state
 *   auto: 앱이 아는 상태. 글자를 주면 끝낸 것이고, 그 글자로 표시한다.
 */
export function splitPrep({ prep, tripId, auto }) {
  const marked = { device: prep[DEVICE] ?? [], trip: prep[tripId] ?? [] };
  const isDone = ({ id, scope }) => (scope === 'auto' ? Boolean(auto[id]) : marked[scope].includes(id));
  return {
    todos: PREP_ITEMS.filter((item) => !isDone(item)),
    dones: PREP_ITEMS.filter(isDone).map((item) =>
      typeof auto[item.id] === 'string' ? { ...item, finished: auto[item.id] } : item,
    ),
  };
}
