import { buildArrivalCard } from './arrivalCard.js';

/** 신고서 칸을 사람이 부르는 이름으로 묶는다. 묶음의 칸이 모두 차야 채운 것이다. */
const GROUPS = [
  { name: '항공편', from: 'trip', ids: ['flightNo'] },
  { name: '공항', from: 'trip', ids: ['entryPort'] },
  { name: '입국 날짜', from: 'trip', ids: ['entryDate'] },
  { name: '숙소 주소', from: 'trip', ids: ['address'] },
  { name: '출국 일정', from: 'trip', ids: ['leaveDate', 'leaveFlightNo'] },
  { name: '영어 이름', from: 'profile', ids: ['surname', 'givenName'] },
  { name: '여권 번호', from: 'profile', ids: ['passportNo'] },
  { name: '생년월일', from: 'profile', ids: ['birthDate'] },
  { name: '성별', from: 'profile', ids: ['sex'] },
  { name: '출생 도시', from: 'profile', ids: ['birthCity'] },
  { name: '연락처', from: 'profile', ids: ['phone', 'email'] },
];

/**
 * 신고서에 채워진 것과 남은 것.
 *
 * @returns {{filled: string[], booking: string[], mine: string[]}}
 *   booking: 예약을 넣으면 채워지는 것, mine: 직접 넣을 것
 */
export function summarizeArrival(trip, profile) {
  const fields = buildArrivalCard(trip, profile).flatMap((section) => section.fields);
  const values = Object.fromEntries(fields.map(({ id, value }) => [id, value]));
  const isFilled = ({ ids }) => ids.every((id) => values[id]);
  const names = (groups) => groups.map(({ name }) => name);
  const missing = GROUPS.filter((group) => !isFilled(group));
  return {
    filled: names(GROUPS.filter(isFilled)),
    booking: names(missing.filter(({ from }) => from === 'trip')),
    mine: names(missing.filter(({ from }) => from === 'profile')),
  };
}
