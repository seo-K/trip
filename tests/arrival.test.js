import { describe, expect, it } from 'vitest';
import { buildArrivalCard } from '../src/arrival/arrivalCard.js';
import { EMPTY_PROFILE } from '../src/arrival/arrivalProfile.js';
import { applyBooking } from '../src/booking/applyBooking.js';
import { createDay, createTrip } from '../src/data/models.js';

// 모두 지어낸 내용이다. 저장소가 공개이므로 실제 여권이나 예약 내용은 넣지 않는다.
const profile = { ...EMPTY_PROFILE, surname: 'HONG', givenName: 'GILDONG', sex: '여성', passportNo: 'M000A0000' };
const lodging = {
  name: '시험 호텔',
  nameLocal: '测试酒店',
  address: '测试路1号',
  addressLocal: '青岛市测试路1号',
  lng: 120.4,
  lat: 36.1,
  checkIn: '2030-05-01',
  checkOut: '2030-05-03',
};
const flight = (kind, flightNo, date, gatewayId) => ({
  kind,
  flightNo,
  date,
  gatewayId,
  departTime: '10:00',
  arriveTime: '11:30',
});
const emptyTrip = () =>
  createTrip({ startDate: '2030-05-01', cityId: 'qingdao', days: [createDay({ date: '2030-05-01' })] });
const valuesOf = (trip) =>
  Object.fromEntries(
    buildArrivalCard(trip, profile).flatMap(({ fields }) => fields.map(({ id, value }) => [id, value])),
  );

describe('입국신고서', () => {
  it('예약한 항공편과 숙소로 칸을 채운다', () => {
    const trip = applyBooking(emptyTrip(), {
      flights: [flight('arrival', 'ZZ1234', '2030-05-01', 'TAO'), flight('departure', '7C5678', '2030-05-03', 'PVG')],
      lodgings: [lodging],
    });
    expect(valuesOf(trip)).toMatchObject({
      surname: 'HONG',
      flightNo: 'ZZ1234',
      entryCity: 'Qingdao',
      entryPort: 'Qingdao Airport',
      entryDate: '2030-05-01',
      address: '青岛市测试路1号 测试酒店',
      leaving: '예',
      leaveDate: '2030-05-03',
      leaveFlightNo: '7C5678',
      leaveCity: 'Shanghai',
    });
  });

  it('편명을 모르면 시각을 편명으로 잘못 넣지 않는다', () => {
    const trip = applyBooking(emptyTrip(), {
      flights: [flight('arrival', '', '2030-05-01', 'TAO')],
      lodgings: [],
    });
    expect(valuesOf(trip)).toMatchObject({ flightNo: '', entryPort: 'Qingdao Airport', address: '' });
  });

  it('예약이 없으면 입국 날짜만 채운다', () => {
    expect(valuesOf(emptyTrip())).toMatchObject({
      flightNo: '',
      entryCity: '',
      entryDate: '2030-05-01',
      leaving: '아니오',
      leaveDate: '',
      leaveCity: '',
    });
  });
});
