import { flightNoteOf } from '../booking/flightNote.js';
import { CITIES } from '../data/cities.js';
import { tripEndDate } from '../data/models.js';

export const ARRIVAL_CARD_URL = 'https://s.nia.gov.cn/ArrivalCardFillingPC/entry-registation-home';

/**
 * @typedef {Object} CardField
 * @property {string} id
 * @property {string} label
 * @property {string} labelEn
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
      return { flightNo: flightNo.replace(/\s/g, '').toUpperCase(), date: day.date, ...place };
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
    address: lodgingAddress(trip.lodging),
    leaveDate: departure?.date ?? tripEndDate(trip) ?? '',
    leaveCity: departure?.city?.nameEn ?? '',
    leavePort: departure?.gateway?.nameEn ?? '',
    leaveFlightNo: departure?.flightNo ?? '',
  };
}

/**
 * 온라인 입국신고서의 순서대로 채운 내용. 관광 목적의 무비자 입국을 기준으로 한다.
 *
 * @param {import('../data/models.js').Trip} trip
 * @param {typeof import('./arrivalProfile.js').EMPTY_PROFILE} profile
 * @returns {{title: string, fields: CardField[]}[]}
 */
export function buildArrivalCard(trip, profile) {
  const plan = readTrip(trip);
  const mine = (id, label, labelEn, more) => ({ id, label, labelEn, value: profile[id], from: 'profile', ...more });
  const planned = (id, label, labelEn, more) => ({ id, label, labelEn, value: plan[id], from: 'trip', ...more });
  const chosen = (id, label, labelEn, options, value) => ({ id, label, labelEn, options, value, wide: true });

  return [
    {
      title: '기본 정보',
      fields: [
        mine('surname', '성', 'Surname'),
        mine('givenName', '이름', 'Given names'),
        mine('birthDate', '생년월일', 'Date of birth'),
        mine('passportNo', '여권 번호', 'Passport No.'),
        { ...mine('sex', '성별', 'Sex'), options: ['남', '여'] },
        { id: 'nationality', label: '국적', labelEn: 'Nationality', value: '대한민국' },
      ],
    },
    {
      title: '입국 정보',
      fields: [
        planned('flightNo', '입국 항공편', 'Flight No.'),
        planned('entryCity', '입국 도시', 'City of entry'),
        planned('entryPort', '입국 통상구', 'Port of entry', { wide: true }),
        mine('phone', '전화번호', 'Phone'),
        mine('email', '이메일', 'Email'),
        chosen('visa', '유효한 비자 등 입국 허가 소지', 'Valid visa or permit', ['예', '아니오'], '아니오'),
        chosen('policy', '입국 정책', 'Entry policy', ['무비자 입국'], '무비자 입국'),
      ],
    },
    {
      title: '개인 정보',
      fields: [
        mine('birthCountry', '출생 국가', 'Country of birth'),
        mine('birthCity', '출생 도시', 'City of birth'),
      ],
    },
    {
      title: '여행 정보',
      fields: [
        chosen('purpose', '입국 사유', 'Purpose of visit', ['관광/휴양'], '관광/휴양'),
        planned('entryDate', '입국 날짜', 'Date of entry'),
        planned('visitCity', '방문 도시', 'City to visit'),
        mine('recentCountries', '최근 2년 방문 국가', 'Countries visited', { wide: true }),
        planned('address', '중국 내 주소', 'Address in China', { wide: true }),
        planned('leaveDate', '출국 날짜', 'Date of departure'),
        planned('leaveFlightNo', '출국 항공편', 'Flight No.'),
        planned('leaveCity', '출국 도시', 'City of departure'),
        planned('leavePort', '출국 통상구', 'Port of departure'),
      ],
    },
  ];
}
