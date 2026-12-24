/**
 * 입국신고서에 적는 개인 정보. 여권 정보가 들어 있어 여행과 따로 두고,
 * 이 브라우저 밖으로 내보내지 않는다. 일정 복사(data/transfer.js)에도 넣지 않는다.
 */
const PROFILE_KEY = 'trip-app:v1:arrivalProfile';

export const EMPTY_PROFILE = {
  surname: '',
  givenName: '',
  sex: '',
  birthDate: '',
  passportNo: '',
  phone: '',
  email: '',
  birthCountry: '대한민국',
  birthCity: '',
  recentCountries: '',
};

export function loadProfile() {
  try {
    return { ...EMPTY_PROFILE, ...JSON.parse(localStorage.getItem(PROFILE_KEY)) };
  } catch {
    return EMPTY_PROFILE;
  }
}

/** @returns {boolean} 저장했는지 */
export function saveProfile(profile) {
  try {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    return true;
  } catch {
    return false;
  }
}

export function clearProfile() {
  localStorage.removeItem(PROFILE_KEY);
}
