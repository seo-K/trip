/**
 * @typedef {Object} AmapCredentials
 * @property {string} key
 * @property {{securityJsCode: string} | {serviceHost: string}} security
 * @property {'saved'|'env'|'deployed'} source
 */

const text = (value) => (typeof value === 'string' ? value.trim() : '');

/**
 * 고덕 키를 정한다. `.env`(로컬 개발), Netlify 환경 변수, 개편 전 화면(/basic)에서 이 브라우저에
 * 저장한 키 순서다. Netlify에 넣은 보안 키는 브라우저로 내려오지 않고
 * netlify/functions/amap-service.mjs가 붙인다.
 *
 * @returns {AmapCredentials|null}
 */
export function resolveAmapCredentials({ saved, env, deployedKey, origin }) {
  const direct = (pair, source) => {
    const key = text(pair?.key);
    const securityJsCode = text(pair?.securityCode);
    return key && securityJsCode ? { key, security: { securityJsCode }, source } : null;
  };
  const deployed = text(deployedKey) && {
    key: text(deployedKey),
    security: { serviceHost: `${origin}/_AMapService` },
    source: 'deployed',
  };
  return direct(env, 'env') || deployed || direct(saved, 'saved');
}
