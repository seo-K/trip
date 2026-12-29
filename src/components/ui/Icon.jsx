const PATHS = {
  trip: 'M6 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8.5 17.5H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-4h6.5',
  course: 'M6 4h12v17l-6-4.5L6 21z',
  list: 'M5 4h14v16H5zM8.5 9h7M8.5 13h7M8.5 17h4',
  map: 'M9 4.5L3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5zM9 4.5v13M15 6.5v13',
  home: 'M4 11.5 12 5l8 6.5V20h-5.5v-5h-5v5H4z',
  check: 'M5 12.5l4.7 4.7L19 7.5',
  calendarPlus: 'M4 6h16v14.5H4zM4 10h16M8 3.5V7M16 3.5V7M12 12.5v5.5M9.2 15.2h5.6',
  close: 'M5 5l14 14M19 5 5 19',
  minus: 'M6 12h12',
  handle: 'M4 7.5h16M4 12h16M4 16.5h16',
  share: 'M12 15V3.5M8 7l4-3.5L16 7M8 10.5H5.5V20.5h13V10.5H16',
  back: 'M15 5l-7 7 7 7',
  forward: 'M9 5l7 7-7 7',
  down: 'M5 9l7 7 7-7',
  plus: 'M12 5v14M5 12h14',
  edit: 'M4 20l1-4.5L16 4.5l3.5 3.5L8.5 19z',
  swap: 'M4 6h16M4 12h16M4 18h16',
  turn: 'M5 9a7.5 7.5 0 1 1-.5 5M5 4v5h5',
  talk: 'M4 5h16v11.5h-8.5L7 20.5v-4H4zM8 9h8M8 12.5h5',
  sim: 'M7 3h7l4 4v14H7zM10 12h5v5h-5z',
  card: 'M3 6h18v12H3zM3 10h18M6.5 14.5h4',
  form: 'M5 3.5h14v17H5zM8.5 8h7M8.5 12h7M8.5 16h4',
  save: 'M12 4v11M7.5 11l4.5 4.5 4.5-4.5M5 20h14',
  ticket: 'M3.5 7h17v3.5a1.8 1.8 0 0 0 0 3.5v3h-17v-3a1.8 1.8 0 0 0 0-3.5zM14 7v10',
  arrow: 'M12 21V5M5.5 11 12 4.5 18.5 11',
  up: 'M12 20V5M6 11l6-6 6 6',
  below: 'M12 4v15M6 13l6 6 6-6',
  more: 'M5 12h.01M12 12h.01M19 12h.01',
  trash: 'M4.5 7h15M9.5 7V4h5v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5',
};

/** 선으로 그린 아이콘. 뜻은 옆의 글자나 버튼의 aria-label이 전한다. */
export default function Icon({ name, size = 24, weight = 2, ...rest }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={weight}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
