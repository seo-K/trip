# Trip — 여행 경로 기록

날짜별로 방문한 장소·사진·메모를 기록하면, 고덕 지도(Amap) 위에 번호가 매겨진 마커와 이동 경로가
그려지는 개인용 여행 기록 웹앱입니다.

- **왼쪽 사이드바** — 여행 / Day / 장소 관리, 메모, 사진
- **오른쪽 지도** — 방문 순서대로 번호가 매겨진 커스텀 마커 + 방향 화살표가 있는 점선 경로

React + **순수 CSS Modules**로만 작성했습니다. Tailwind 같은 유틸리티 CSS 프레임워크는 쓰지 않았습니다.

## 시작하기

```bash
npm install
npm run dev      # http://localhost:5173
```

| 스크립트 | 설명 |
| --- | --- |
| `npm run dev` | 개발 서버 |
| `npm run build` | 프로덕션 빌드 (`dist/`) |
| `npm run preview` | 빌드 결과 미리보기 |
| `npm run lint` | oxlint |

## Amap 키 설정

지도를 표시하려면 고덕 지도 API 키 두 개가 필요합니다.

1. [Amap 개발자 콘솔](https://console.amap.com/dev/key/app)에서 애플리케이션을 만듭니다.
2. 서비스 플랫폼을 **Web端(JS API)** 으로 선택합니다.
3. 발급된 **Key**와 **안전 키(securityJsCode)** 를 등록합니다.

등록 방법은 두 가지이고, **앱 안에서 입력한 값이 `.env`보다 우선**합니다.

**방법 A — 앱 안에서 입력 (권장)**
처음 실행하면 설정 모달이 뜹니다. 두 값을 넣고 저장하면 됩니다. 값은 이 브라우저의
`localStorage`에만 저장됩니다.

**방법 B — `.env` 파일**

```bash
cp .env.example .env
```

```
VITE_AMAP_KEY=발급받은_키
VITE_AMAP_SECURITY_CODE=발급받은_보안_키
```

`.env`는 `.gitignore`에 포함되어 있습니다.

> **키를 바꾸면 페이지가 새로고침됩니다.** Amap JS API는 문서당 한 번만 초기화할 수 있고,
> `_AMapSecurityConfig`는 SDK 스크립트가 로드되기 *전에* 설정되어야 하기 때문입니다.

> **보안 안내:** 브라우저에 넣는 보안 키는 개발자 도구로 확인할 수 있습니다. 공개 서비스로
> 배포한다면 Amap이 권장하는 백엔드 프록시(`serviceHost`) 방식을 쓰세요. 개인용이라면 이대로도
> 괜찮습니다.

## 쩌리맵 (`/jjeorimap/`)

`jjeorimap/` 폴더는 인터넷이 끊겨도 열리는 상하이 여행 지도입니다. 코드는 분리되어 있고, 배포할 때
`dist/jjeorimap`에 함께 들어갑니다. 자세한 내용은 [jjeorimap/README.md](jjeorimap/README.md)를 보세요.

## 사용법

- **+ 새 여행** 으로 여행을 만들고, **+ Day N 추가** 로 날짜를 늘립니다. 새 Day의 날짜는 이전
  날의 다음 날로 자동 설정됩니다.
- **+ 장소 추가** → 장소를 검색하거나 **지도에서 선택** 을 눌러 지도를 클릭하면 좌표와 주소가
  자동으로 채워집니다 (역지오코딩).
- 사진은 업로드하거나 이미지 URL을 붙여넣을 수 있습니다.
- **↑ ↓** 로 순서를 바꿉니다. 날의 처음/끝에서 누르면 **앞뒤 Day로 이동**합니다.
- 사이드바의 장소 이름을 클릭하면 지도가 해당 마커로 이동하고 정보창이 열립니다.
- 좌표가 없는 장소도 저장되지만 지도에는 표시되지 않습니다 (`위치 미지정`).

## 데이터 저장 위치

모든 데이터는 브라우저 안에만 저장됩니다. 서버가 없습니다.

| 데이터 | 저장소 | 이유 |
| --- | --- | --- |
| 여행·Day·장소·메모 | `localStorage` (`trip-app:v1:trips`) | 용량이 작음 (장소 수십 개 = 수 KB) |
| 업로드한 사진 | **IndexedDB** (`idb-keyval`) | base64로 `localStorage`에 넣으면 약 5MB 한도를 금방 초과 |
| Amap 키 | `localStorage` | — |

사진은 저장 전에 `<canvas>`로 **최대 1600px / JPEG 0.8** 로 리사이즈합니다. 장소·Day·여행을
삭제하면 연결된 사진 blob도 IndexedDB에서 함께 삭제됩니다.

## 구조

```
src/
├── amap/          Amap SDK 연동 (로더, 지도 인스턴스, 마커/경로 동기화, 지오코딩)
├── components/    layout · map · sidebar · settings · ui
├── context/       TripContext(useReducer) · SettingsContext · MapContext
├── data/          모델, localStorage, IndexedDB 사진 저장소
├── styles/        tokens.css · reset.css · amap-overlays.css (전역)
└── utils/         id · date · debounce · image
```

설계상 알아둘 점:

- **상태**는 `useReducer` + Context입니다. 외부 상태 라이브러리를 쓰지 않았습니다.
- **마커 동기화**(`useMarkersAndPolyline.js`)는 장소 id 기준으로 **diff** 합니다. 메모를 한 글자
  칠 때마다 마커를 전부 지웠다 다시 그리면 지도가 깜빡이기 때문입니다.
- **CSS Modules**를 컴포넌트마다 옆에 두고 씁니다. 전역 CSS는 디자인 토큰·리셋과, Amap이 직접
  주입하는 DOM(마커·정보창) 스타일뿐입니다 — 이 노드들은 SDK가 소유하므로 클래스명이 전역이어야
  합니다.
- 지도 키가 없어도 사이드바의 일정 기록은 그대로 동작합니다.
