import { describe, expect, it } from 'vitest';
import { findDates } from '../src/booking/bookingDates.js';
import { findBookingProblem, planTripDates } from '../src/booking/applyBooking.js';
import { mergeBookings, parseBooking } from '../src/booking/parseBooking.js';
import { initialState, tripReducer } from '../src/context/tripReducer.js';

// 모두 지어낸 예약입니다. 실제 예약 내용은 저장소에 넣지 않습니다.
const TODAY = '2026-12-23';
const parse = (text) => parseBooking(text, TODAY);

describe('날짜 읽기', () => {
  it.each([
    ['2027-03-12(금)', ['2027-03-12']],
    ['2027년 3월 12일 (금)', ['2027-03-12']],
    ['3박 (2027.03.12~03.15)', ['2027-03-12', '2027-03-15']],
    ['27.03.12(금) - 27.03.15(월)', ['2027-03-12', '2027-03-15']],
    ['12MAR2027 (FRI)', ['2027-03-12']],
    ['12 Mar 2027', ['2027-03-12']],
    ['Fri, Mar 12, 2027', ['2027-03-12']],
    ['3월 12일', ['2027-03-12']],
    ['12월 20일', ['2026-12-20']],
    ['3月12日 周五', ['2027-03-12']],
    ['10月18日 周六', ['2025-10-18']],
    ['3.12(금)', ['2027-03-12']],
    ['2027년 13월 40일', []],
    ['010-1234-5678', []],
  ])('%s', (text, expected) => {
    expect(findDates(text, TODAY).map(({ iso }) => iso)).toEqual(expected);
  });
});

describe('항공편 읽기', () => {
  it('편명이 시각 뒤에 나오는 왕복 예약', () => {
    const { flights, lodging, cityId } = parse(`항공권 예약 상세
예약번호 1234567890123
인천 一 상하이
2027년 3월 12일 (금)ㆍ직항ㆍ2시간 10분
09:40                       11:20
ICN 인천국제공항 11              PVG 푸동국제공항 71
중국동방항공 MU5901 - 이코노미
상하이 一 인천
2027년 3월 15일 (월)ㆍ직항ㆍ2시간 0분
14:25                        17:25
PVG 푸동국제공항 71             ICN 인천국제공항 11
중국동방항공 MU5902 + 이코노미
총 결제금액 312,400원`);
    expect(cityId).toBe('shanghai');
    expect(lodging).toBeNull();
    expect(flights).toEqual([
      { kind: 'arrival', flightNo: 'MU5901', date: '2027-03-12', departTime: '09:40', arriveTime: '11:20', cityId: 'shanghai', gatewayId: 'PVG' },
      { kind: 'departure', flightNo: 'MU5902', date: '2027-03-15', departTime: '14:25', arriveTime: '17:25', cityId: 'shanghai', gatewayId: 'PVG' },
    ]);
  });

  it('편명이 먼저 나오고 N0V처럼 잘못 읽힌 전자항공권', () => {
    const { flights } = parse(`e-Ticket Itinerary
Booking Reference ABC1D2
TW901 Tway Air
SEOUL INCHEON (ICN) JINAN YAOQIANG (TNA)
10:10                  11:20
06NOV2027 (SAT)           06NOV2027 (SAT)
TW902 Tway Air
JINAN YAOQIANG (TNA) SEOUL INCHEON (ICN)
15:10                   18:05
09N0V2027 (TUE)          09N0V2027 (TUE)`);
    expect(flights.map((f) => [f.kind, f.flightNo, f.date, f.departTime, f.arriveTime, f.gatewayId])).toEqual([
      ['arrival', 'TW901', '2027-11-06', '10:10', '11:20', 'TNA'],
      ['departure', 'TW902', '2027-11-09', '15:10', '18:05', 'TNA'],
    ]);
  });

  it('날짜가 편명 위에 있고 결제일이 섞인 화면', () => {
    const { flights } = parse(`인천 ↔ 칭다오 왕복
예약일 2026-12-01
가는 편 2027-04-02(금)
SC 4901 산동항공
오후 2:20 인천 국제공항(ICN)
오후 2:55 칭다오 자오둥 국제공항(TAO)
오는 편 2027-04-05(월)
SC 4902 산동항공
09:10 칭다오 자오둥 국제공항(TAO)
11:50 인천 국제공항(ICN)`);
    expect(flights.map((f) => [f.kind, f.flightNo, f.date, f.departTime, f.arriveTime])).toEqual([
      ['arrival', 'SC4901', '2027-04-02', '14:20', '14:55'],
      ['departure', 'SC4902', '2027-04-05', '09:10', '11:50'],
    ]);
  });

  it('편명이 출발과 도착 사이에 있는 화면', () => {
    const { flights } = parse(`가는 편 2027.04.02(금)
09:40 ICN 인천 T1
MU5901 2시간 20분
11:20 PVG 푸둥 T1
오는 편 2027.04.05(월)
14:25 PVG 푸둥 T1
MU5902 2시간
17:25 ICN 인천 T1`);
    expect(flights.map((f) => [f.kind, f.flightNo, f.date, f.departTime, f.arriveTime])).toEqual([
      ['arrival', 'MU5901', '2027-04-02', '09:40', '11:20'],
      ['departure', 'MU5902', '2027-04-05', '14:25', '17:25'],
    ]);
  });

  it('편명의 영문을 잘못 읽어도 항공편을 잃지 않는다', () => {
    const outbound = '인천 → 상하이\n2027년 3월 12일\n09:40 11:20\n중국동방항공 MU5901\n';
    const inbound = '상하이 → 인천\n2027년 3월 15일\n14:25 17:25\n';
    const numbers = (text) => parse(text).flights.map((f) => [f.kind, f.flightNo, f.date]);
    expect(numbers(`${outbound}${inbound}중국동방항공 ㅁ5902`)[1]).toEqual(['departure', 'MU5902', '2027-03-15']);
    expect(numbers(`${outbound}${inbound}이코노미`)[1]).toEqual(['departure', '', '2027-03-15']);
  });

  it('항공사 이름에 든 지명을 출발지로 읽지 않는다', () => {
    expect(parse('제주항공 7C 8402\n칭다오 → 인천 2027-05-01 08:00 10:30').flights[0].kind).toBe('departure');
  });

  it('밤에 떠나 다음 날 도착하면 도착일로 넣는다', () => {
    const [flight] = parse('OZ 901 2027-05-01 ICN 23:30 → PEK 00:40').flights;
    expect(flight).toMatchObject({ kind: 'arrival', date: '2027-05-02', gatewayId: 'PEK' });
  });

  it('도시 이름만 있으면 대표 공항, 공항 이름이 있으면 그 공항', () => {
    expect(parse('KE 101 서울 → 베이징 2027-05-01 08:00 09:10').flights[0].gatewayId).toBe('PEK');
    expect(parse('김포 08:00 → 상하이 홍차오 09:10 2027-05-01 KE 2207').flights[0].gatewayId).toBe('SHA');
  });

  it('앱에 없는 공항의 항공편은 넣지 않는다', () => {
    expect(parse('KE 101 ICN → CAN 2027-05-01 08:00 11:10').flights).toEqual([]);
  });
});

describe('숙소 읽기', () => {
  it('한국어와 중국어 이름이 함께 있는 예약', () => {
    const booking = parse(`예약 완료
지난 테스트광장 예시 호텔
济南测试广场样例酒店
山东省济南市历下区测试北路12号
체크인                            체크아웃
2027년 3월 12일 (금)       2027년 3월 15일 (월)
14:00 이후                       12:00 이전
무료 취소 2027년 3월 10일까지
3박ㆍ객실 1개ㆍ성인 2명`);
    expect(booking.flights).toEqual([]);
    expect(booking.cityId).toBe('jinan');
    expect(booking.lodging).toEqual({
      name: '지난 테스트광장 예시 호텔',
      nameLocal: '济南测试广场样例酒店',
      addressLocal: '山东省济南市历下区测试北路12号',
      checkIn: '2027-03-12',
      checkOut: '2027-03-15',
    });
  });

  it('글자 사이가 벌어진 중국어 예약', () => {
    const { lodging } = parse(`订单 详情
上 海 测 试 大 饭店
浦东 新 区 测试 大 道 535 号
入 住 离 店
3 月 12 日 周 五 3 月 15 日 周一
14:00 后 12:00 前
共 3 晚 1 间 豪华 双 床 房`);
    expect(lodging).toMatchObject({
      name: '上海测试大饭店',
      nameLocal: '上海测试大饭店',
      addressLocal: '浦东新区测试大道535号',
      checkIn: '2027-03-12',
      checkOut: '2027-03-15',
    });
  });

  it('줄이 나뉜 영어 이름을 잇고, 체크인과 박 수로 체크아웃을 계산한다', () => {
    const { lodging } = parse(`Booking confirmation
Example Hotel Jinan Central
Square
No.12 Test North Road, Lixia, Jinan,
China
Check-in
Fri, Mar 12, 2027
Your stay: 3 nights, 1 room`);
    expect(lodging).toMatchObject({
      name: 'Example Hotel Jinan Central Square',
      nameLocal: '',
      addressLocal: 'No.12 Test North Road, Lixia, Jinan,',
      checkIn: '2027-03-12',
      checkOut: '2027-03-15',
    });
  });

  it('예약과 상관없는 사진에서는 아무것도 찾지 않는다', () => {
    expect(parse('오늘 점심 12:30\n지난 주에 본 영화')).toEqual({ cityId: null, flights: [], lodging: null });
  });
});

it('여러 장을 모으고 같은 항공편은 한 번만 남긴다', () => {
  const flight = parse('KE 101 ICN → PEK 2027-05-01 08:00 09:10');
  const hotel = parse('베이징 테스트 호텔\n체크인 2027-05-01 체크아웃 2027-05-04');
  const merged = mergeBookings([hotel, flight, flight]);
  expect(merged.flights).toHaveLength(1);
  expect(merged).toMatchObject({ cityId: 'beijing', lodgings: [{ name: '베이징 테스트 호텔', checkOut: '2027-05-04' }] });
});

describe('숙소 사진 모으기', () => {
  const read = (...texts) => mergeBookings(texts.map(parse)).lodgings;
  const first = '베이징 첫째 호텔\n체크인 2027-05-01 체크아웃 2027-05-03';

  it('다른 숙소는 따로 남긴다', () => {
    const second = '베이징 둘째 호텔\n체크인 2027-05-03 체크아웃 2027-05-05';
    expect(read(first, second, first).map(({ name }) => name)).toEqual(['베이징 첫째 호텔', '베이징 둘째 호텔']);
  });

  it('이름과 날짜를 나눠 찍은 사진은 한 숙소로 합친다', () => {
    expect(read('베이징 첫째 호텔', '체크인 2027-05-01 체크아웃 2027-05-03')).toMatchObject([
      { name: '베이징 첫째 호텔', checkIn: '2027-05-01', checkOut: '2027-05-03' },
    ]);
  });

  it('항공권에 섞인 호텔 광고는 숙소로 넣지 않는다', () => {
    expect(read('KE 101 ICN → PEK 2027-05-01 08:00 09:10\n베이징 특가 호텔')).toEqual([]);
  });
});

describe('일정에 넣기', () => {
  const arrival = { kind: 'arrival', flightNo: 'MU5901', date: '2027-03-12', departTime: '09:40', arriveTime: '11:20', gatewayId: 'PVG' };
  const departure = { kind: 'departure', flightNo: 'MU5902', date: '2027-03-15', departTime: '14:25', arriveTime: '17:25', gatewayId: 'PVG' };
  const lodging = { name: '테스트 호텔', nameLocal: '上海测试大饭店', address: '', addressLocal: '', lng: 121.5, lat: 31.2 };
  const stay = { ...lodging, checkIn: '2027-03-12', checkOut: '2027-03-15' };
  const booking = { flights: [arrival, departure], lodgings: [stay] };
  const summary = (trip) => trip.days.map((day) => [day.date, day.spots.map((spot) => spot.name)]);
  const apply = (state, action) => tripReducer(state, { type: 'APPLY_BOOKING', ...action });
  const newTrip = () => apply(initialState, { tripId: null, cityId: 'shanghai', booking });

  it('새 여행을 예약 기간만큼 만든다', () => {
    const [trip] = newTrip().trips;
    expect(trip).toMatchObject({ name: '상하이 여행', cityId: 'shanghai', gatewayId: 'PVG', startDate: '2027-03-12' });
    expect(summary(trip)).toEqual([
      ['2027-03-12', ['상하이 푸둥 국제공항', '테스트 호텔']],
      ['2027-03-13', []],
      ['2027-03-14', []],
      ['2027-03-15', ['테스트 호텔', '상하이 푸둥 국제공항']],
    ]);
    expect(trip.days[0].spots[0].notes).toBe('도착 MU5901 09:40 출발, 11:20 도착');
  });

  it('같은 예약을 다시 넣어도 장소가 늘지 않고 메모가 남는다', () => {
    const state = newTrip();
    state.trips[0].days[0].spots[0].notes += '\n유심 받기';
    const [trip] = apply(state, { tripId: state.activeTripId, booking }).trips;
    expect(trip.days.map((day) => day.spots.length)).toEqual([2, 0, 0, 2]);
    expect(trip.days[0].spots[0].notes).toBe('도착 MU5901 09:40 출발, 11:20 도착\n유심 받기');
  });

  it('직접 만든 여행의 공항 자리를 채우고 날짜를 예약에 맞춘다', () => {
    const plan = { cityId: 'shanghai', startDate: '2027-01-01', dayCount: 3, lodging: null };
    const made = tripReducer(initialState, { type: 'CREATE_TRIP_FROM_PLAN', plan });
    const [trip] = apply(made, { tripId: made.activeTripId, booking: { ...booking, flights: [arrival] } }).trips;
    expect(summary(trip).map(([date, names]) => [date, names.length])).toEqual([
      ['2027-03-12', 2],
      ['2027-03-13', 0],
      ['2027-03-14', 1],
      ['2027-03-15', 1],
    ]);
  });

  it('여행 기간 안의 예약이면 시작일이 그대로다', () => {
    const trip = { startDate: '2027-03-10', dayCount: 4 };
    expect(planTripDates(trip, booking)).toEqual({ startDate: '2027-03-10', dayCount: 6 });
  });

  it('돌아오는 항공편만 있으면 그날을 마지막 날로 본다', () => {
    const only = { flights: [departure], lodgings: [] };
    expect(planTripDates({ startDate: '2027-01-01', dayCount: 4 }, only)).toEqual({ startDate: '2027-03-12', dayCount: 4 });
    expect(planTripDates({ startDate: '2027-03-12', dayCount: 3 }, only)).toEqual({ startDate: '2027-03-12', dayCount: 4 });
  });

  it('숙소를 옮기는 날에는 두 숙소가 모두 들어간다', () => {
    const moved = { ...stay, name: '둘째 호텔', nameLocal: '上海第二酒店', checkIn: '2027-03-14' };
    const lodgings = [{ ...stay, checkOut: '2027-03-14' }, moved];
    const [trip] = apply(initialState, { tripId: null, cityId: 'shanghai', booking: { flights: [], lodgings } }).trips;
    expect(summary(trip).map(([, names]) => names)).toEqual([['테스트 호텔'], [], ['테스트 호텔', '둘째 호텔'], ['둘째 호텔']]);
    expect(trip.lodging).toEqual(lodging);
  });

  it('넣을 수 없는 예약을 알려 준다', () => {
    const trip = { startDate: '2027-01-01', dayCount: 0 };
    const problem = (patch) => findBookingProblem(trip, { ...booking, ...patch });
    expect(problem({})).toBe('');
    expect(problem({ flights: [], lodgings: [] })).toMatch('하나 이상');
    expect(problem({ flights: [{ ...arrival, date: '' }] })).toMatch('항공편 날짜');
    expect(problem({ lodgings: [{ ...stay, checkOut: '2027-03-12' }] })).toMatch('체크아웃');
    expect(problem({ flights: [arrival, { ...departure, date: '2027-03-01' }] })).toMatch('빠릅니다');
    expect(problem({ flights: [arrival, { ...departure, date: '2027-05-01' }] })).toMatch('30일');
    expect(problem({ flights: [], lodgings: [{ ...stay, checkIn: '', checkOut: '' }] })).toMatch('체크인');
  });
});
