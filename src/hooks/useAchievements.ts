import { useSyncExternalStore } from 'react';
import { coreAchievements, RETRO_UNLOCKS } from '../data/achievements';
import { getUnlocked, isComplete, subscribe } from '../utils/achievements';

/** The achievements unlocked in this browser, kept current */
export function useAchievements() {
  const unlocked = useSyncExternalStore(subscribe, getUnlocked);
  return {
    unlocked,
    /** Unlocked achievements that count toward 100% */
    done: coreAchievements.filter((a) => unlocked.includes(a.id)).length,
    complete: isComplete(unlocked),
    retroUnlocked: RETRO_UNLOCKS.some((id) => unlocked.includes(id))
  };
}
