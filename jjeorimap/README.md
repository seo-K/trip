# 쩌리맵 (가칭)

인터넷이 끊겨도 열리는 중국 여행 후기 지도입니다. 첫 도시는 상하이입니다.
상위 폴더의 쩌리바(여행 기록)와 코드가 분리되어 있고, 같은 사이트의 `/jjeorimap/` 경로에 함께 배포됩니다.

## 실행

```sh
npm install
npm run dev      # 개발 서버 (오프라인 저장은 동작하지 않음)
npm test
npm run build && npm run preview   # 오프라인 저장까지 확인
```

## 구조

```text
src/
├─ data/shanghai.ts   장소와 후기 데이터
├─ types/place.ts     데이터 구조
├─ lib/               고덕 링크, 좌표 변환, 지도 스타일
├─ hooks/             지도, 복사, 오프라인 상태, 주소(#) 처리
├─ components/        화면 조각 (BEM)
└─ styles/main.scss
netlify/functions/    고덕 보안 키 프록시
public/map/           오프라인 지도, 글꼴, 아이콘
```

## 후기 추가

`src/data/shanghai.ts`에서 장소의 `review`를 채웁니다. 사진은 `public/photos/`에 넣고 `photos/파일명`으로 적습니다.

```ts
review: {
  verdict: 'again', // again: 또 갈래요, once: 한 번이면 충분, skip: 안 가도 돼요
  summary: '한 줄 결론',
  good: '좋았던 점',
  bad: '아쉬운 점',
  tip: '팁',
  visitedAt: '2025-01',
},
```

`coord`는 고덕 기준(GCJ-02) `[경도, 위도]`입니다. 배경 지도에 그릴 때만 WGS84로 바꿉니다.

## 배포

상위 폴더의 `netlify.toml`이 쩌리바를 빌드한 뒤 쩌리맵을 `dist/jjeorimap`에 넣습니다. 서비스 워커의 범위도 `/jjeorimap/`이라 쩌리바 화면은 캐시하지 않습니다.

온라인이면 고덕지도를, 키가 없거나 연결에 실패하면 오프라인 지도를 보여 줍니다. 키는 아래 순서로 찾습니다.

| 순서 | 키 위치 | 비고 |
|---|---|---|
| 1 | 쩌리바 설정 화면에서 저장한 키 | 같은 브라우저에서만 적용 |
| 2 | Netlify 환경 변수 `AMAP_KEY`, `AMAP_SECURITY_CODE` | 모든 기기에 적용. 넣은 뒤 다시 배포해야 함 |

- `AMAP_KEY`는 브라우저에 공개되는 값입니다. `AMAP_SECURITY_CODE`는 `netlify/functions/amap-service.mts`가 서버에서 붙이므로 브라우저에 내려가지 않습니다. 범위에 Functions를 포함해야 합니다.
- 키 값은 저장소에 적지 않습니다.

## 지도 데이터

`public/map/shanghai.pmtiles`는 [Protomaps](https://protomaps.com) 배경 지도에서 상하이 시내와 주가각만 잘라 낸 파일입니다(최대 확대 14).

- 지도 데이터: © OpenStreetMap contributors, ODbL
- 글꼴과 아이콘: [protomaps/basemaps-assets](https://github.com/protomaps/basemaps-assets) (Noto Sans는 SIL OFL)
