interface StreetSignProps {
  nameZh: string;
  addressZh: string;
  size?: 'default' | 'large';
}

/** 상하이 도로 표지판 모양으로 중국어 이름과 주소를 보여 줍니다. */
export function StreetSign({ nameZh, addressZh, size = 'default' }: StreetSignProps) {
  return (
    <div className={`street-sign${size === 'large' ? ' street-sign--large' : ''}`} lang="zh-CN">
      <p className="street-sign__name">{nameZh}</p>
      <address className="street-sign__address">{addressZh}</address>
    </div>
  );
}
