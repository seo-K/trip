import { getPlace } from './places.js';

/**
 * 추천 코스. 코스를 추가하려면 이 배열에만 항목을 넣으면 된다.
 *
 * @typedef {Object} Course
 * @property {string} id
 * @property {string} cityId
 * @property {string} name
 * @property {string} note         추천하는 이유. 비어 있으면 화면에 나오지 않는다.
 * @property {boolean} isSample    직접 정한 코스로 바꾸기 전의 예시
 * @property {string[][]} days     날짜별 추천 장소 id (places.js)
 */

const RIVER = ['shen-da-cheng', 'nanjing-east-road', 'the-bund', 'yu-garden'];
const LANE = ['wukang-mansion', 'tianzifang', 'xintiandi', 'starbucks-roastery'];

/** @type {Course[]} */
export const COURSES = [
  {
    id: 'river',
    cityId: 'shanghai',
    name: '난징동루에서 예원까지',
    note: '',
    isSample: true,
    days: [RIVER],
  },
  {
    id: 'lane',
    cityId: 'shanghai',
    name: '우캉맨션에서 신천지 지나 난징시루까지',
    note: '',
    isSample: true,
    days: [LANE],
  },
  {
    id: 'two-days',
    cityId: 'shanghai',
    name: '상하이 시내 이틀',
    note: '',
    isSample: true,
    days: [RIVER, LANE],
  },
];

export function getCourse(courseId) {
  return COURSES.find((course) => course.id === courseId) ?? null;
}

/** 코스의 장소를 날짜별 배열로 돌려준다. */
export function courseDays(course) {
  return course.days.map((ids) => ids.map(getPlace).filter(Boolean));
}
