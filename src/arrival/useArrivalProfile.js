import { useState } from 'react';
import { EMPTY_PROFILE, clearProfile, loadProfile, saveProfile } from './arrivalProfile.js';

/** 이 기기에 저장한 입국신고서 개인 정보. */
export function useArrivalProfile() {
  const [profile, setProfile] = useState(loadProfile);

  return {
    profile,
    filled: Boolean(profile.passportNo),
    /** @returns {boolean} 저장했는지 */
    save: (next) => {
      const ok = saveProfile(next);
      if (ok) setProfile(next);
      return ok;
    },
    clear: () => {
      clearProfile();
      setProfile(EMPTY_PROFILE);
    },
  };
}
