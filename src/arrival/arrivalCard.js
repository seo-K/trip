import { flightNoteOf } from '../booking/flightNote.js';
import { CITIES } from '../data/cities.js';
import { lodgingOn } from '../data/lodging.js';

/** 공식 온라인 신고서. 폰과 PC의 주소가 다르고 칸은 같다. */
export function arrivalCardUrl(isPhone) {
  return isPhone
    ? 'https://s.nia.gov.cn/ArrivalCardFillingPhone/'
    : 'https://s.nia.gov.cn/ArrivalCardFillingPC/entry-registation-home';
}

/**
 * @typedef {Object} CardField
 * @property {string} id
 * @property {string} label  공식 신고서의 한국어 이름
 * @property {string} value
 * @property {string[]} [options]  고르는 칸의 보기. value가 고른 값이다.
 * @property {'profile'|'trip'} [from]  비어 있을 때 채우러 갈 곳
 * @property {boolean} [wide]
 */

function findGateway(matches) {
  for (const city of CITIES) {
    const gateway = city.gateways.find((item) => item.kind === 'airport' && matches(item));
    if (gateway) return { city, gateway };
  }
  return null;
}

/** 일정에 들어 있는 도착편이나 출발편. 예약을 넣지 않았으면 null. */
function findFlight(trip, label) {
  for (const day of trip.days) {
    for (const spot of day.spots) {
      const note = flightNoteOf(spot);
      if (!note.startsWith(label)) continue;
      const flightNo = note.match(/\b(?:[A-Z]{2}|[A-Z]\d|\d[A-Z])\s?\d{2,4}\b/i)?.[0] ?? '';
      const place = findGateway(({ nameLocal }) => nameLocal === spot.nameLocal);
      return { flightNo: flightNo.replace(/\s/g, '').toUpperCase(), date: day.date, day, ...place };
    }
  }
  return null;
}

/** 숙소의 중국어 주소와 이름. 주소가 없으면 빈 문자열이다. */
function lodgingAddress(lodging) {
  const address = lodging?.addressLocal || lodging?.address;
  if (!address) return '';
  return [address, lodging.nameLocal || lodging.name].filter(Boolean).join(' ');
}

/** 일정에서 알 수 있는 내용. */
function readTrip(trip) {
  const arrival = findFlight(trip, '도착');
  const departure = findFlight(trip, '출발');
  const entry = arrival ?? findGateway(({ id }) => id === trip.gatewayId);
  const visited = CITIES.find(({ id }) => id === trip.cityId) ?? entry?.city;
  return {
    flightNo: arrival?.flightNo ?? '',
    entryCity: entry?.city.nameEn ?? '',
    entryPort: entry?.gateway.nameEn ?? '',
    entryDate: arrival?.date ?? trip.startDate ?? '',
    visitCity: visited?.nameEn ?? '',
    address: lodgingAddress(lodgingOn(trip, arrival?.day)),
    leaving: Boolean(departure),
    leaveDate: departure?.date ?? '',
    leaveCity: departure?.city?.nameEn ?? '',
    leavePort: departure?.gateway?.nameEn ?? '',
    leaveFlightNo: departure?.flightNo ?? '',
  };
}

const YES_NO = ['예', '아니오'];
const FLIGHT = '항공기';

/**
 * 온라인 입국신고서의 순서대로 채운 내용. 관광 목적의 무비자 입국을 기준으로 한다.
 * 국가, 도시, 통상구는 사이트의 영어 목록에서 검색해 고르므로 영어로 적는다.
 *
 * @param {import('../data/models.js').Trip} trip
 * @param {typeof import('./arrivalProfile.js').EMPTY_PROFILE} profile
 * @returns {{title: string, fields: CardField[]}[]}
 */
export function buildArrivalCard(trip, profile) {
  const plan = readTrip(trip);
  const mine = (id, label, more) => ({ id, label, value: profile[id], from: 'profile', ...more });
  const planned = (id, label, more) => ({ id, label, value: plan[id], from: 'trip', ...more });
  const chosen = (id, label, value, options = [value]) => ({ id, label, value, options });

  return [
    {
      title: '기본 정보 입력',
      fields: [
        mine('surname', '영어 성'),
        mine('givenName', '영어 이름'),
        mine('sex', '성별', { options: ['남성', '여성'] }),
        mine('birthDate', '생년월일'),
        { id: 'nation', label: '국가/지역', value: 'Korea' },
        mine('passportNo', '여권 번호'),
        chosen('passportType', '여권 유형', '일반 여권'),
        chosen('entryTransport', '입국 교통편', FLIGHT),
        planned('flightNo', '입국 항공편'),
        planned('entryCity', '입국 도시'),
        planned('entryPort', '입국 통상구', { wide: true }),
      ],
    },
    {
      title: '개인정보 작성',
      fields: [
        mine('birthCountry', '출생국/지역'),
        mine('birthCity', '출생 도시'),
        mine('phone', '전화번호', { wide: true }),
        mine('email', '이메일', { wide: true }),
        { ...chosen('visa', '유효한 비자 등 입국 허가 소지 여부', '아니오', YES_NO), wide: true },
        { ...chosen('policy', '입국 정책 선택', '무비자 입국'), wide: true },
      ],
    },
    {
      title: '여행 정보 신고',
      fields: [
        chosen('purpose', '입국 사유', '관광/휴양'),
        planned('entryDate', '입국 일자'),
        planned('visitCity', '체류 목적지 도시', { wide: true }),
        planned('address', '중국 내 주소', { wide: true }),
        { ...chosen('leaving', '출국 일정 확정 여부', plan.leaving ? '예' : '아니오', YES_NO), wide: true },
        planned('leaveDate', '출국 일자'),
        planned('leaveFlightNo', '출국 항공편'),
        planned('leaveCity', '출국 도시'),
        planned('leavePort', '출국 통상구'),
      ],
    },
  ];
}
