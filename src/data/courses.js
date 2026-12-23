import { getPlace } from './places.js';

/**
 * 추천 코스. 코스를 추가하려면 이 배열에만 항목을 넣으면 된다.
 *
 * @typedef {Object} Course
 * @property {string} id
 * @property {string} cityId
 * @property {string} name
 * @property {string} note         추천하는 이유. 비어 있으면 화면에 나오지 않는다.
 * @property {string[][]} days     날짜별 추천 장소 id (places/도시.js)
 */

const BUND = ['hen-jiu-yi-qian', 'nanjing-east-road', 'the-bund'];
const OLD_SHANGHAI = ['yu-garden', 'xintiandi', 'tianzifang'];
const JINAN_LAKE = ['daming-lake', 'chaoran-tower', 'quancheng-square', 'kuanhouli'];
const JINAN_OLD_TOWN = [
  'minzu-street-market',
  'lao-shangbu',
  'baotu-spring',
  'wulongtan',
  'qushuiting-street',
  'baihuazhou',
  'furong-street',
];

/** @type {Course[]} */
export const COURSES = [
  {
    id: 'shanghai-4days',
    cityId: 'shanghai',
    name: '상하이 나흘',
    note: '',
    days: [BUND, OLD_SHANGHAI, ['zhujiajiao', 'wukang-mansion'], ['starbucks-roastery']],
  },
  {
    id: 'shanghai-bund',
    cityId: 'shanghai',
    name: '난징동루에서 와이탄 야경까지',
    note: '',
    days: [BUND],
  },
  {
    id: 'shanghai-old-town',
    cityId: 'shanghai',
    name: '예원, 신천지, 티엔즈팡',
    note: '',
    days: [OLD_SHANGHAI],
  },
  {
    id: 'jinan-3days',
    cityId: 'jinan',
    name: '지난 사흘',
    note: '',
    days: [JINAN_LAKE, JINAN_OLD_TOWN, ['qianfo-mountain', 'heihu-spring', 'quancheng-road']],
  },
  {
    id: 'jinan-old-town',
    cityId: 'jinan',
    name: '아침시장에서 푸룽제까지',
    note: '',
    days: [JINAN_OLD_TOWN],
  },
  {
    id: 'qingdao-2days',
    cityId: 'qingdao',
    name: '칭다오 이틀',
    note: '',
    days: [
      ['zhongshan-road', 'meidaer', 'beer-museum', 'mixc', 'taidong', 'may-fourth-square'],
      ['haipohe-market', 'signal-hill', 'xiaoyushan'],
    ],
  },
  {
    id: 'beijing-3days',
    cityId: 'beijing',
    name: '베이징 사흘',
    note: '',
    days: [
      ['badaling'],
      ['tiananmen', 'forbidden-city', 'shichahai', 'zhongguancun'],
      ['universal-beijing'],
    ],
  },
  {
    id: 'harbin-3days',
    cityId: 'harbin',
    name: '하얼빈 사흘',
    note: '',
    days: [
      ['unit-731', 'ahn-jung-geun', 'saint-sophia', 'lao-chu-jia', 'central-street', 'laodaowai'],
      ['hongzhuan-market', 'zhang-baopu'],
      ['tiger-park', 'songhua-river', 'guandong-lane'],
    ],
  },
];

export function getCourse(courseId) {
  return COURSES.find((course) => course.id === courseId) ?? null;
}

/** 코스의 장소를 날짜별 배열로 돌려준다. */
export function courseDays(course) {
  return course.days.map((ids) => ids.map(getPlace).filter(Boolean));
}
