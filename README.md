# 쩌리바

중국 여행 일정 웹앱입니다. **추천 코스**를 골라 담거나 **일정**을 날짜별로 직접 짜면, 지도에 번호가
매겨진 핀과 경로가 그려집니다. 여행 중에는 다음 장소를 크게 보여줍니다.

| 주소 | 내용 | 코드 |
| --- | --- | --- |
| `/` | 새 쩌리바 | `src/` |
| `/basic/` | 개편 전 쩌리바. 비교용으로 보관 | `basic/`, `backup/zheliba-original` 브랜치 |

두 주소는 같은 브라우저 저장소를 쓰므로 **한쪽에서 고친 일정은 다른 쪽에도 반영됩니다.**

React + **순수 CSS Modules**로만 작성했습니다. Tailwind 같은 유틸리티 CSS 프레임워크는 쓰지 않았습니다.

## 시작하기

```bash
npm install
npm run dev      # http://localhost:5173
```

| 스크립트 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 |
| `npm run build` | 프로덕션 빌드 (`dist/`, 개편 전 화면은 `dist/basic/`) |
| `npm test` | 테스트 |
| `npm run preview` | 빌드 결과 미리보기 |
| `npm run lint` | oxlint |

## Amap 키 설정

지도를 표시하려면 고덕 지도 API 키 두 개가 필요합니다.

1. [Amap 개발자 콘솔](https://console.amap.com/dev/key/app)에서 애플리케이션을 만듭니다.
2. 서비스 플랫폼을 **Web端(JS API)** 으로 선택합니다.
3. 발급된 **Key**와 **안전 키(securityJsCode)** 를 등록합니다.

키는 아래 순서로 찾습니다. 값은 저장소에 적지 않습니다.

| 순서 | 위치 | 적용 범위 |
| --- | --- | --- |
| 1 | `.env`의 `VITE_AMAP_KEY`, `VITE_AMAP_SECURITY_CODE` | 로컬 개발 |
| 2 | Netlify 환경 변수 `AMAP_KEY`, `AMAP_SECURITY_CODE` | 모든 방문자. 넣은 뒤 다시 배포해야 함 |
| 3 | `/basic/`의 설정 화면에서 저장한 키 | 저장한 브라우저만 |

- Netlify에 넣은 보안 키는 `netlify/functions/amap-service.mjs`가 서버에서 붙이므로 브라우저에 내려가지 않습니다.
- 키가 없거나 고덕에 연결되지 않으면 저장된 오프라인 지도(상하이, 칭다오)로 바뀝니다.

## 추천 장소와 코스 추가

- 장소: `src/data/places/도시.js`. 좌표는 고덕 기준(GCJ-02)입니다. `aliases`에 다른 한국어 이름을 적으면
  그 이름으로도 검색됩니다.
- 코스: `src/data/courses.js`. `note`에 추천하는 이유를 적으면 코스 화면에 나옵니다.
- 도시와 공항, 기차역: `src/data/cities.js`

오프라인 지도 `public/map/`은 [Protomaps](https://protomaps.com)에서 상하이와 칭다오만 잘라 낸 파일입니다
(지도 데이터 © OpenStreetMap contributors, ODbL. 글꼴 Noto Sans, SIL OFL).

## 사용법

- **+ 새 여행** 으로 여행을 만들고, **+ Day N 추가** 로 날짜를 늘립니다. 새 Day의 날짜는 이전
  날의 다음 날로 자동 설정됩니다.
- **예약 사진** 에 항공권이나 숙소 예약 캡처를 올리면 어느 예약인지 구분해 편명, 날짜, 시각, 공항, 숙소 이름을 찾아 줍니다.
  확인하고 고친 다음 일정에 넣습니다. 숙소 위치는 고덕지도에서 자동으로 찾습니다.
- **+ 장소 추가** 에서 검색 결과나 추천 장소를 누르면 바로 담깁니다. **지도에서 고르기** 는 누른 곳의
  주소를 찾아 채웁니다(역지오코딩).
- **편집** 을 누르면 오른쪽 손잡이를 끌어 순서를 바꾸거나 다른 Day로 옮깁니다. 번호는 Day마다 1부터입니다.
- 여행 날짜가 되면 다음 장소가 크게 나옵니다. 다녀온 뒤 **다음 장소로** 를 누르면 넘어갑니다.
- 폰에서는 목록을 아래로 끌거나 손잡이를 누르면 지도만 크게 볼 수 있습니다.
- **숙소** 와 **기사에게 보여주기** 는 중국어 이름과 주소를 화면 가득 보여줍니다.
- 이름 옆 색 동그라미로 여행마다 테마 색을 고릅니다.
- 장소는 한국어 이름으로도 찾습니다. 준비된 장소는 인터넷 없이도 검색되고, 이름만 적어도 위치가 들어갑니다.
- 좌표가 없는 장소도 저장되지만 지도에는 표시되지 않습니다.

## 입국신고서

- 중국 온라인 입국신고서에 적을 내용을 신고서 모양으로 보여줍니다. 칸을 누르면 복사됩니다. 인터넷 없이도 열립니다.
- 편명, 날짜, 공항, 숙소 주소는 일정에서 가져옵니다. 여권 정보와 연락처는 한 번 적으면 다음 여행에도 씁니다.
- 여권 정보는 **이 브라우저의 localStorage에만** 저장합니다. 서버로 보내지 않고 **일정 복사** 에도 들어가지 않습니다.
- 칸과 순서는 `src/arrival/arrivalCard.js`에서 고칩니다. 관광 목적의 무비자 입국을 기준으로 합니다.

## 오프라인에서 보기

- 화면은 서비스 워커가 저장하고, 지도 파일은 **저장** 을 눌렀을 때 Cache Storage에 받습니다.
- 지도 파일이 있는 도시는 `src/offline/offlineMaps.js`에 적습니다. 지금은 상하이와 칭다오가 있습니다.
- 아이폰은 사파리와 홈 화면 앱의 저장 공간이 달라, 일정을 복사해 홈 화면 앱에 붙여넣도록 안내합니다.

## 예약 사진 읽기

[Tesseract.js](https://github.com/naptha/tesseract.js)(Apache-2.0)로 **브라우저 안에서** 한국어, 중국어
간체, 영어를 읽습니다. 사진을 서버로 보내지 않으며 API 키와 비용이 없습니다.

- 인식 파일은 빌드할 때 npm 패키지에서 `dist/ocr/`로 복사합니다(`vite/ocrAssets.js`). 외부 CDN을 쓰지 않습니다.
- 약 8MB라 첫 방문 때는 받지 않습니다. 기능을 처음 쓸 때 받아 저장하고, 그다음부터는 오프라인에서도 됩니다.
- 예약 화면마다 배치가 달라 틀릴 수 있습니다. 새 형식은 `tests/booking.test.js`에 **지어낸 내용**으로 추가하고
  `src/booking/parseBooking.js`를 고칩니다. 저장소가 공개이므로 실제 예약 내용은 넣지 않습니다.

## 데이터 저장 위치

모든 데이터는 브라우저 안에만 저장됩니다. 서버가 없습니다.

| 데이터 | 저장소 | 이유 |
| --- | --- | --- |
| 여행·Day·장소 | `localStorage` (`trip-app:v1:trips`) | 용량이 작음 (장소 수십 개 = 수 KB) |
| `/basic/`에서 넣은 사진 | **IndexedDB** (`idb-keyval`) | base64로 `localStorage`에 넣으면 약 5MB 한도를 금방 초과 |
| Amap 키 | `localStorage` | — |

새 화면에는 사진과 메모 칸이 없지만, `/basic/`에서 남긴 내용은 지우지 않습니다. 장소·Day·여행을
삭제하면 연결된 사진 blob도 IndexedDB에서 함께 삭제됩니다.

## 구조

```
src/
├── booking/       예약 사진 읽기 (글자 인식, 항공편·숙소 찾기, 일정에 넣기)
├── amap/          Amap SDK 연동 (로더, 지도 인스턴스, 마커/경로 동기화, 지오코딩)
├── components/    layout · map · course · sidebar(편집) · trip(일정) · ui
├── context/       TripContext(useReducer) · SettingsContext · MapContext · PlannerContext
├── data/          모델, 추천 장소와 코스, localStorage, IndexedDB 사진 저장소
├── offline/       오프라인 지도 (MapLibre, 도시별 지도 파일)
├── theme/         테마 색
├── styles/        tokens.css · reset.css · map-overlays.css (전역)
└── utils/         id · date · debounce · image
```

설계상 알아둘 점:

- **상태**는 `useReducer` + Context입니다. 외부 상태 라이브러리를 쓰지 않았습니다.
- **마커 동기화**(`useMapOverlays.js`)는 장소 id 기준으로 **diff** 합니다. 일정이 바뀔
  때마다 마커를 전부 지웠다 다시 그리면 지도가 깜빡이기 때문입니다.
- **CSS Modules**를 컴포넌트마다 옆에 두고 씁니다. 전역 CSS는 디자인 토큰·리셋과, Amap이 직접
  주입하는 DOM(마커) 스타일뿐입니다 — 이 노드들은 SDK가 소유하므로 클래스명이 전역이어야
  합니다.
- 지도 키가 없어도 사이드바의 일정은 그대로 동작합니다.
