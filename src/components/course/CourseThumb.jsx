import { useMemo } from 'react';
import { dayTone } from '../../theme/themes.js';
import { getCityMap, projectOnCityMap } from '../../data/cityMaps.js';
import styles from './Course.module.css';

const WIDTH = 368;
const HEIGHT = 148;
const PADDING = 26;
const DAY_COUNT = ['하루', '이틀', '사흘', '나흘'];

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

/** 경로가 모두 들어오도록 도시 그림의 위치와 배율을 정한다. */
function frame(points, map) {
  const xs = points.map(([x]) => x);
  const ys = points.map(([, y]) => y);
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = Math.max(
    WIDTH / map.width,
    Math.min(1, (WIDTH - PADDING * 2) / (right - left || 1), (HEIGHT - PADDING * 2) / (bottom - top || 1)),
  );
  return {
    scale,
    x: clamp(WIDTH / 2 - ((left + right) / 2) * scale, WIDTH - map.width * scale, 0),
    y: clamp(HEIGHT / 2 - ((top + bottom) / 2) * scale, HEIGHT - map.height * scale, 0),
  };
}

/** 코스 경로를 도시 지도 위에 그린 작은 그림. */
export default function CourseThumb({ cityId, days }) {
  const { map, view, lines } = useMemo(() => {
    // 멀리 떨어진 곳까지 넣으면 시내 경로가 점처럼 작아진다.
    const nearby = days.map((places) => places.filter((place) => !place.isSuburb));
    const map = getCityMap(cityId, nearby.flat());
    const projected = nearby.map((places) => places.map((place) => projectOnCityMap(map, place)));
    const nextView = frame(projected.flat(), map);
    return {
      map,
      view: nextView,
      lines: projected.map((line) =>
        line.map(([x, y]) => [x * nextView.scale + nextView.x, y * nextView.scale + nextView.y]),
      ),
    };
  }, [days, cityId]);

  return (
    <span className={styles.thumb}>
      <svg
        className={styles.thumbMap}
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {map.src && (
          <image
            href={map.src}
            x={view.x}
            y={view.y}
            width={map.width * view.scale}
            height={map.height * view.scale}
          />
        )}
        {lines.map((line, i) => (
          <g key={i} fill="none" strokeLinejoin="round" style={{ stroke: dayTone(i) }} strokeWidth="3">
            <polyline points={line.join(' ')} style={{ stroke: '#fff' }} strokeWidth="6" />
            <polyline points={line.join(' ')} />
            {line.map(([x, y]) => (
              <circle key={`${x},${y}`} cx={x} cy={y} r="5.5" fill="#fff" />
            ))}
          </g>
        ))}
      </svg>
      <span className={styles.thumbLabel}>
        {DAY_COUNT[days.length - 1] ?? `${days.length}일`}, {days.flat().length}곳
      </span>
      {map.src && <span className={styles.thumbCredit}>© OpenStreetMap</span>}
    </span>
  );
}
