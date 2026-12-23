import { CITIES } from '../data/cities.js';
import { addDays } from '../utils/date.js';
import { findDates } from './bookingDates.js';

/**
 * @typedef {Object} BookedFlight
 * @property {'arrival'|'departure'} kind  중국에 도착하는 편인지, 중국에서 떠나는 편인지
 * @property {string} flightNo
 * @property {string} date         도착 편은 도착일, 떠나는 편은 출발일
 * @property {string} departTime   `HH:MM`
 * @property {string} arriveTime   `HH:MM`
 * @property {string} cityId
 * @property {string} gatewayId
 */

/**
 * @typedef {Object} BookedLodging
 * @property {string} name
 * @property {string} nameLocal
 * @property {string} addressLocal
 * @property {string} checkIn
 * @property {string} checkOut
 */

const AIRLINES =
  'KE|OZ|7C|LJ|TW|BX|ZE|RS|RF|YP|MU|FM|CA|CZ|SC|HO|9C|ZH|HU|MF|3U|8L|QW|GJ|JD|GS|EU|TV|KN|PN|DR|DZ|G5|NS|CX|HX|UO|BR|CI';
/** 편명의 영문 두 글자를 잘못 읽었을 때 항공사 이름으로 되살린다. */
const AIRLINE_NAMES = {
  대한항공: 'KE', 아시아나항공: 'OZ', 제주항공: '7C', 진에어: 'LJ', 티웨이항공: 'TW', 에어부산: 'BX',
  이스타항공: 'ZE', 에어서울: 'RS', 중국동방항공: 'MU', 동방항공: 'MU', 상하이항공: 'FM', 중국국제항공: 'CA',
  중국남방항공: 'CZ', 남방항공: 'CZ', 산동항공: 'SC', 춘추항공: '9C', 길상항공: 'HO', 준야오항공: 'HO',
  심천항공: 'ZH', 선전항공: 'ZH', 하이난항공: 'HU', 샤먼항공: 'MF', 칭다오항공: 'QW',
};
const AIRLINE_NAME = Object.keys(AIRLINE_NAMES).join('|');
/** 한국 쪽 공항. 앱에 없는 중국 공항과 구분해야 방향을 알 수 있다. */
const HOME_AIRPORTS =
  /\b(?:ICN|GMP|PUS|CJU|TAE|CJJ|MWX)\b|인천|김포|김해|부산|제주|대구|청주|무안|서울|SEOUL|INCHEON|GIMPO|GIMHAE|BUSAN|JEJU|首尔|仁川|金浦|釜山|济州/gi;

/** 여행 날짜가 아닌 날짜가 적히는 줄 */
const OTHER_DATE_LINE =
  /예약\s*일|결제|발권|구매|취소|환불|생년월일|유효\s*기간|issued?|booked on|payment|paid|cancel|refund|birth|下单|预订时间|支付|取消|退款|退订/i;
/** 출발, 도착이 아닌 시각이 적히는 줄 */
const OTHER_TIME_LINE =
  /소요|비행\s*시간|탑승\s*(?:시|마감|시작)|체크인|체크아웃|duration|boarding|check-?\s?(?:in|out)|总时长|飞行时长|登机|入住|离店/i;

const CHECK_IN = /체크\s*인|입실|check-?\s?in|入住/i;
const CHECK_OUT = /체크\s*아웃|퇴실|check-?\s?out|离店|退房/i;
const HOTEL =
  /호텔|리조트|호스텔|게스트\s*하우스|酒店|饭店|宾馆|旅馆|旅社|客栈|民宿|青旅|公寓|\b(?:hotel|inn|resort|hostel|suites|guest\s?house)\b/i;
/** 숙소 이름이 아니라 안내 문구인 줄 */
const HOTEL_NOTICE =
  /예약|정보|연락|문의|전화|규정|정책|안내|요금|리뷰|서비스|닷컴|시설|위치|바로가기|보기|订单|电话|联系|政策|须知|设施|预订|预定|点评|导航|confirm|booking|policy|contact|phone|details|reservation|\.com|[?!。]/i;
const ADDRESS_LOCAL = /\p{Script=Han}.*(?:路|街|大道|道|巷|胡同|里).*\d+\s*(?:号|弄)|\p{Script=Han}+(?:省|市).*(?:区|县).*(?:路|街|道)/u;
const ADDRESS_LATIN = /\d.*\b(?:road|rd|street|st|avenue|ave|lane|district)\b/i;
const HAN = /\p{Script=Han}/u;
const HANGUL = /[가-힣]/;

/** 글자 인식이 자주 틀리는 부분을 바로잡고, 한자 사이에 들어간 빈칸을 없앤다. */
function normalize(text) {
  return text
    .normalize('NFKC')
    .replace(/(?<=\p{Script=Han})[ \t]+(?=\p{Script=Han})/gu, '')
    .replace(/(?<=\p{Script=Han})[ \t]+(?=\d+\s*[号弄月日年晚])|(?<=\d)[ \t]+(?=[号弄])/gu, '')
    .replace(/(?<=\d[年月]) (?=\d)/g, '')
    .replace(/(\d)[ \t]?N0V/g, '$1NOV')
    .replace(/(\d)[ \t]?0CT/g, '$1OCT')
    .replace(/\b0Z(?=\s?\d{3,4}\b)/g, 'OZ')
    .replace(/(\d{1,2}) ?: ?(\d{2})/g, '$1:$2')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
}

/** "중국동방항공 ㅁ5902"처럼 자음만 남은 편명을 "중국동방항공 MU5902"으로 고친다. */
function repairFlightNumbers(text) {
  const pattern = new RegExp(`(${AIRLINE_NAME})( ?)[\\u1100-\\u11ff\\u3131-\\u318e]+ ?(?=\\d{3,4}(?!\\d))`, 'g');
  return text.replace(pattern, (_, name) => `${name} ${AIRLINE_NAMES[name]}`);
}

/** 조건에 맞는 줄을 같은 길이의 빈칸으로 바꿔, 나머지 글자의 위치를 지킨다. */
function blankLines(text, pattern) {
  return text
    .split('\n')
    .map((line) => (pattern.test(line) ? ' '.repeat(line.length) : line))
    .join('\n');
}

const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/ /g, '\\s*');

/** 공항 이름이 도시 이름보다 앞에 와야 "상하이 푸둥 국제공항"을 공항으로 읽는다. */
const CHINA_PLACES = [
  ...CITIES.flatMap((city) =>
    city.gateways
      .filter(({ kind }) => kind === 'airport')
      .flatMap((airport) => {
        const names = [airport.name, airport.nameLocal, ...(airport.aliases ?? [])];
        // "푸동공항"과 "푸동국제공항"을 같은 이름으로 읽는다. 도시 이름만 남는 별칭은 뺀다.
        const stems = names
          .map((name) => name.replace(city.name, '').replace(city.nameLocal, '').replace(/\s*(?:국제)?공항$|国际机场$/, '').trim())
          .filter(Boolean);
        return [
          { pattern: `\\b${airport.id}\\b`, cityId: city.id, gatewayId: airport.id },
          ...[...new Set(stems)].map((stem) => ({ pattern: escape(stem), cityId: city.id, gatewayId: airport.id })),
        ];
      }),
  ),
  ...CITIES.map((city) => ({
    // "지난 예약"처럼 도시가 아닌 말은 건너뛴다.
    pattern: `${city.name}(?!\\s*(?:예약|여행|주|달|해|번))|${city.nameLocal}|\\b${city.id}\\b`,
    cityId: city.id,
    gatewayId: null,
  })),
];

function findPlaces(text) {
  // "제주항공", "에어부산"은 지명이 아니다.
  const places = text.replace(new RegExp(AIRLINE_NAME, 'g'), (name) => ' '.repeat(name.length));
  const found = [...places.matchAll(HOME_AIRPORTS)].map((match) => ({
    type: 'place',
    index: match.index,
    home: true,
    exact: /^[A-Z]{3}$/.test(match[0]),
  }));
  let rest = places;
  for (const { pattern, cityId, gatewayId } of CHINA_PLACES) {
    rest = rest.replace(new RegExp(pattern, 'gi'), (...args) => {
      const index = args.find((arg) => typeof arg === 'number');
      found.push({ type: 'place', index, home: false, exact: Boolean(gatewayId), cityId, gatewayId });
      return ' '.repeat(args[0].length);
    });
  }
  return found;
}

function findTimes(text) {
  const pattern = /(오전|오후|上午|下午|\b[AP]M)?\s?(?<!\d)([01]?\d|2[0-3]):([0-5]\d)(?!\d)(?:\s?([AP]M)\b)?/gi;
  return [...text.matchAll(pattern)].map((match) => {
    const half = (match[1] ?? match[4] ?? '').toUpperCase();
    let hour = Number(match[2]);
    if (/오후|下午|PM/.test(half) && hour < 12) hour += 12;
    if (/오전|上午|AM/.test(half) && hour === 12) hour = 0;
    return { type: 'time', index: match.index, value: `${String(hour).padStart(2, '0')}:${match[3]}` };
  });
}

function findFlightNumbers(text) {
  const seen = new Set();
  return [...text.matchAll(new RegExp(`\\b(${AIRLINES})[ -]?(\\d{3,4})(?!\\d|:)`, 'g'))].flatMap((match) => {
    const value = `${match[1]}${match[2]}`;
    if (seen.has(value)) return [];
    seen.add(value);
    return [{ type: 'flight', index: match.index, value }];
  });
}

/**
 * 읽은 순서대로 늘어놓은 조각을 항공편마다 나눈다.
 * 편명이 시각 앞, 뒤, 출발과 도착 시각 사이에 나오는 화면이 모두 있다.
 */
function splitByFlight(tokens) {
  const numbers = tokens.flatMap((token, i) => (token.type === 'flight' ? [i] : []));
  if (numbers.length === 0) return [tokens];

  const countTimes = (list) => list.filter(({ type }) => type === 'time').length;
  const timesBefore = countTimes(tokens.slice(0, numbers[0]));

  if (timesBefore === 1) {
    let start = 0;
    return numbers.map((at) => {
      const arrive = tokens.findIndex(({ type }, i) => i > at && type === 'time');
      const next = tokens.findIndex(({ type }, i) => arrive >= 0 && i > arrive && (type === 'time' || type === 'date'));
      const end = next >= 0 ? next : tokens.length;
      const part = tokens.slice(start, end);
      start = end;
      return part;
    });
  }
  if (timesBefore >= 2) {
    const parts = numbers.map((at, i) => tokens.slice(i === 0 ? 0 : numbers[i - 1] + 1, at + 1));
    const rest = tokens.slice(numbers.at(-1) + 1);
    // 마지막 항공편의 편명을 읽지 못했어도 시각과 구간은 살린다.
    return countTimes(rest) >= 2 ? [...parts, rest] : [...parts.slice(0, -1), [...parts.at(-1), ...rest]];
  }

  // 첫 편명 앞에 날짜나 구간이 있으면, 다음 항공편의 것도 그 편명 앞에 있다.
  const hasHeading = tokens.slice(0, numbers[0]).some(({ type }) => type === 'date' || type === 'place');
  const starts = numbers.map((at, i) => {
    if (i === 0) return 0;
    if (!hasHeading) return at;
    const lastTime = tokens.slice(0, at).findLastIndex(({ type }) => type === 'time');
    const heading = tokens.slice(lastTime + 1, at).findIndex(({ type }) => type === 'date');
    return heading >= 0 ? lastTime + 1 + heading : at;
  });
  return starts.map((start, i) => tokens.slice(start, starts[i + 1]));
}

/** "인천 ↔ 상하이" 같은 제목보다 공항 코드의 순서가 정확하다. */
function readPlaces(tokens) {
  const places = tokens.filter(({ type }) => type === 'place');
  const exact = places.filter((place) => place.exact);
  return new Set(exact.map(({ home, cityId }) => home || cityId)).size > 1 ? exact : places;
}

/** 구간을 읽지 못한 편명은 바로 앞 항공편(previous)의 돌아오는 편으로 본다. */
function readFlight(tokens, previous) {
  const places = readPlaces(tokens);
  const times = tokens.filter(({ type }) => type === 'time').map(({ value }) => value);
  const dates = [...new Set(tokens.filter(({ type }) => type === 'date').map(({ value }) => value))].sort();
  const flightNo = tokens.find(({ type }) => type === 'flight')?.value ?? '';

  const from = places[0];
  const to = places.find(({ home, cityId }) => from && (home !== from.home || cityId !== from.cityId));
  if (!flightNo && times.length < 2) return null;
  if (!from || !to) {
    if (!flightNo || !previous || previous.kind !== 'arrival') return null;
    const [departTime = '', arriveTime = ''] = times;
    return { ...previous, kind: 'departure', flightNo, date: dates[0] ?? '', departTime, arriveTime };
  }

  const kind = to.home ? 'departure' : 'arrival';
  const city = CITIES.find(({ id }) => id === (to.home ? from : to).cityId);
  const airports = city.gateways.filter((gateway) => gateway.kind === 'airport');
  const gatewayId =
    places.find((place) => place.cityId === city.id && place.gatewayId)?.gatewayId ??
    (airports.find(({ primary }) => primary) ?? airports[0]).id;

  const [departTime = '', arriveTime = ''] = times;
  let date = dates[0] ?? '';
  if (kind === 'arrival' && date) {
    const overnight = departTime && arriveTime && arriveTime < departTime;
    if (dates[1] === addDays(date, 1) || overnight) date = addDays(date, 1);
  }
  return { kind, flightNo, date, departTime, arriveTime, cityId: city.id, gatewayId };
}

function readFlights(text, today) {
  const dates = findDates(blankLines(text, OTHER_DATE_LINE), today);
  const tokens = [
    ...findFlightNumbers(text),
    ...findPlaces(text),
    ...findTimes(blankLines(text, OTHER_TIME_LINE)),
    ...dates.map(({ index, iso }) => ({ type: 'date', index, value: iso })),
  ].sort((a, b) => a.index - b.index);

  // 편명이 없는 호텔 화면을 항공편으로 읽지 않는다.
  if (!tokens.some(({ type }) => type === 'flight') && (CHECK_IN.test(text) || HOTEL.test(text))) return [];
  const flights = [];
  for (const part of splitByFlight(tokens)) {
    const flight = readFlight(part, flights.at(-1));
    if (flight) flights.push(flight);
  }
  return flights;
}

/** 줄 끝에서 잘려 다음 줄로 넘어간 영어 이름을 잇는다. */
function joinWrapped(lines, index) {
  const next = lines[index + 1] ?? '';
  const isTail = /^[A-Z][A-Za-z&' ]{1,24}$/.test(next) && next.split(' ').length <= 2 && !HOTEL.test(next);
  return isTail && !/check/i.test(next) ? `${lines[index]} ${next}` : lines[index];
}

const cleanName = (line) =>
  line
    .replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N})）]+$/gu, '')
    .replace(/^(?:호텔명|숙소명|숙소|酒店名称|Hotel name)\s*:\s*/i, '');

function readStayDates(text, today) {
  const dates = findDates(blankLines(text, OTHER_DATE_LINE), today);
  const label = text.search(CHECK_IN);
  const after = dates.filter(({ index }) => index > label);
  const isos = [...new Set((after.length > 0 ? after : dates).map(({ iso }) => iso))];
  const nights = Number(text.match(/(\d{1,2})\s*(?:박|nights?\b|晚)/i)?.[1] ?? 0);

  // 체크인과 체크아웃이 나란히 적혀 있어 처음 두 날짜가 숙박 기간이다.
  const [checkIn = '', second = ''] = isos.slice(0, 2).sort();
  return { checkIn, checkOut: second || (checkIn && nights ? addDays(checkIn, nights) : '') };
}

function readLodging(text, today) {
  const lines = text.split('\n').map((line) => line.trim());
  const isName = (line) =>
    HOTEL.test(line) && line.length <= 70 && !HOTEL_NOTICE.test(line) && !ADDRESS_LOCAL.test(line);
  const names = lines.flatMap((line, i) => (isName(line) ? [cleanName(joinWrapped(lines, i))] : []));

  const korean = names.find((name) => HANGUL.test(name));
  const local = names.find((name) => HAN.test(name) && !HANGUL.test(name));
  const latin = names.find((name) => !HAN.test(name) && !HANGUL.test(name));
  const isStay = CHECK_IN.test(text) || CHECK_OUT.test(text);
  if (names.length === 0 && !isStay) return null;

  const address = lines.find((line) => ADDRESS_LOCAL.test(line)) ?? lines.find((line) => ADDRESS_LATIN.test(line)) ?? '';
  return {
    name: korean ?? local ?? latin ?? '',
    nameLocal: local ?? '',
    addressLocal: address.replace(/^(?:주소|地址|Address)\s*:?\s*/i, ''),
    ...(isStay || findFlightNumbers(text).length === 0 ? readStayDates(text, today) : { checkIn: '', checkOut: '' }),
  };
}

function readCityId(text, flights) {
  if (flights.length > 0) return flights[0].cityId;
  return findPlaces(text)
    .filter(({ home }) => !home)
    .sort((a, b) => a.index - b.index)[0]?.cityId ?? null;
}

/**
 * 예약 화면에서 인식한 글자에서 항공편과 숙소를 찾는다.
 * @param {string} rawText
 * @param {string} today `YYYY-MM-DD`. 연도가 없는 날짜를 정할 때 쓴다.
 * @returns {{cityId: string|null, flights: BookedFlight[], lodging: BookedLodging|null}}
 */
export function parseBooking(rawText, today) {
  const text = repairFlightNumbers(normalize(rawText));
  const flights = readFlights(text, today);
  return { cityId: readCityId(text, flights), flights, lodging: readLodging(text, today) };
}

const flightKey = ({ flightNo, kind, date }) => `${flightNo || kind}|${date}`;

/** 이미 있는 항공편은 빼고 더한다. */
export function mergeFlights(flights, found) {
  const known = new Set(flights.map(flightKey));
  const added = found.filter((flight) => {
    const key = flightKey(flight);
    if (known.has(key)) return false;
    known.add(key);
    return true;
  });
  return [...flights, ...added];
}

/** 이름이나 숙박 날짜가 같거나, 한쪽에 이름이나 날짜가 없으면 같은 예약을 나눠 찍은 것으로 본다. */
function isSameStay(a, b) {
  if (a.name && b.name) {
    if (a.name === b.name || (a.nameLocal && a.nameLocal === b.nameLocal)) return true;
    return Boolean(a.checkIn) && a.checkIn === b.checkIn && a.checkOut === b.checkOut;
  }
  return !a.checkIn || !b.checkIn || a.checkIn === b.checkIn;
}

/** 같은 숙소면 빈칸만 채우고, 다른 숙소면 더한다. */
export function mergeLodgings(lodgings, found) {
  return found.reduce((list, next) => {
    const at = list.findIndex((lodging) => isSameStay(lodging, next));
    if (at < 0) return [...list, next];
    const filled = Object.fromEntries(
      Object.entries(next).filter(([key, value]) => value && !list[at][key]),
    );
    if (Object.keys(filled).length === 0) return list;
    return list.map((lodging, i) => (i === at ? { ...lodging, ...filled } : lodging));
  }, lodgings);
}

/** 항공권에 섞인 호텔 광고는 체크인 날짜가 없다. */
const isBookedLodging = ({ flights, lodging }) =>
  Boolean(lodging) && (flights.length === 0 || Boolean(lodging.name && lodging.checkIn));

/**
 * 여러 장에서 읽은 결과를 하나로 모은다.
 * @returns {{cityId: string|null, flights: BookedFlight[], lodgings: BookedLodging[]}}
 */
export function mergeBookings(bookings) {
  const flights = bookings.reduce((list, booking) => mergeFlights(list, booking.flights), []);
  return {
    cityId: bookings.find(({ cityId }) => cityId)?.cityId ?? null,
    flights: flights.sort((a, b) => a.date.localeCompare(b.date)),
    lodgings: mergeLodgings([], bookings.filter(isBookedLodging).map(({ lodging }) => lodging)),
  };
}
