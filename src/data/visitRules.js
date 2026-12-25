const MONDAY = 1;
/** 공휴일의 임시 개관은 해마다 공지로 정해져 앱이 알 수 없다. */
const OPEN_ON_HOLIDAYS = '공휴일에는 열 수 있으니 확인하세요.';

/**
 * 가기 전에 알아야 하는 것. 확인한 장소만 적는다. 적지 않은 곳이 늘 열려 있다는 뜻은 아니다.
 *
 * @typedef {Object} VisitRule
 * @property {string} checkedAt       마지막으로 확인한 날
 * @property {string} source          확인한 곳
 * @property {number} [closedWeekday] 쉬는 요일 (0 일요일 ~ 6 토요일)
 * @property {string} [closedNote]    쉬는 요일의 예외
 * @property {{from: string, to: string, label: string, note: string}[]} [closures] 기간 휴관
 * @property {string} [booking]       예약 방법. 있으면 예약이 필요하다.
 * @property {string} [passport]      여권을 어떻게 쓰는지. 있으면 여권이 필요하다.
 */

/** @type {Record<string, VisitRule>} */
export const VISIT_RULES = {
  'beer-museum': {
    checkedAt: '2026-12-25',
    source: 'https://m.jiemian.com/article/15337250.html',
    closures: [
      {
        from: '2026-12-01',
        to: '2027-02-20',
        label: '공사로 휴관',
        note: '2027년 2월 21일 일부 재개관 예정입니다.',
      },
    ],
    passport: '실물로 챙기기',
  },
  'forbidden-city': {
    checkedAt: '2026-12-25',
    source: 'https://chinasurvivalkit.com/blog/forbidden-city-tickets',
    closedWeekday: MONDAY,
    closedNote: OPEN_ON_HOLIDAYS,
    booking: '7일 전부터, 당일 표 없음',
    passport: '예약한 여권 실물 챙기기',
  },
  tiananmen: {
    checkedAt: '2026-12-25',
    source: 'https://zouzou.app/zh/articles/tiananmen-square-reservation',
    booking: '전날까지 예약',
    passport: '예약할 때 쓴 여권 챙기기',
  },
  badaling: {
    checkedAt: '2026-12-25',
    source: 'https://www.travelerlocal.com/cities/great-wall-badaling-tickets-foreign-visitors',
    booking: '7일 전부터 예약',
    passport: '예약할 때 쓴 여권 챙기기',
  },
  'universal-beijing': {
    checkedAt: '2026-12-25',
    source: 'https://simplechinatrip.com/guides/universal-beijing-resort-tickets-foreigners/',
    passport: '표 살 때 쓴 여권 실물 챙기기',
  },
  'yu-garden': {
    checkedAt: '2026-12-25',
    source: 'https://yugarden.org/guides/yu-garden-tickets-hours/',
    closedWeekday: MONDAY,
    closedNote: OPEN_ON_HOLIDAYS,
  },
  'shanghai-disneyland': {
    checkedAt: '2026-12-25',
    source: 'https://app.xinhuanet.com/news/article.html?articleId=e783887a-fa42-4751-894b-5b13fe60b6c5',
    passport: '표 살 때 쓴 여권 실물 챙기기',
  },
  'unit-731': {
    checkedAt: '2026-12-25',
    source: 'https://wap.hljnews.cn/template/43/6977969716872192.html',
    closedWeekday: MONDAY,
    closedNote: OPEN_ON_HOLIDAYS,
    booking: '1~7일 전에 예약',
    passport: '예약할 때 쓴 여권 챙기기',
  },
};
