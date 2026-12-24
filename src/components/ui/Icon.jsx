const PATHS = {
  trip: 'M6 20a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM18 9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5zM8.5 17.5H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-4h6.5',
  record: 'M3.5 5h17v14h-17zM3.5 16l5-5 4 4 2.5-2.5 5.5 5M15.5 9.5h.01',
  course: 'M6 4h12v17l-6-4.5L6 21z',
  list: 'M5 4h14v16H5zM8.5 9h7M8.5 13h7M8.5 17h4',
  map: 'M9 4.5L3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5zM9 4.5v13M15 6.5v13',
  home: 'M4 11.5 12 5l8 6.5V20h-5.5v-5h-5v5H4z',
  camera: 'M3.5 8h4l1.5-2.5h6L16.5 8h4v11.5h-17zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z',
  check: 'M5 12.5l4.7 4.7L19 7.5',
  close: 'M5 5l14 14M19 5 5 19',
  minus: 'M6 12h12',
  handle: 'M4 7.5h16M4 12h16M4 16.5h16',
  share: 'M12 15V3.5M8 7l4-3.5L16 7M8 10.5H5.5V20.5h13V10.5H16',
  arrow: 'M12 21V5M5.5 11 12 4.5 18.5 11',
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
