import { useSyncExternalStore } from 'react';
import { season } from '../utils/season';

/**
 * Whether the seasonal touches show. On unless the visitor turns them off, and
 * kept in this browser. A small shared store, so the page decorations, the idle
 * scene and the Bug Hunter icon all follow one switch.
 */
const KEY = 'seasonal';

let enabled = (() => {
  try {
    return localStorage.getItem(KEY) !== 'off';
  } catch {
    return true;
  }
})();

// The one-time tip that points at the switch; it never returns once it has been dealt with
const TIP_KEY = 'seasonal-tip';

let tipSeen = (() => {
  try {
    return localStorage.getItem(TIP_KEY) === 'seen';
  } catch {
    return false;
  }
})();

const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const dismissTip = () => {
  if (tipSeen) return;
  tipSeen = true;
  try {
    localStorage.setItem(TIP_KEY, 'seen');
  } catch {
    // The tip may show again next visit
  }
  listeners.forEach((l) => l());
};

const toggle = () => {
  enabled = !enabled;
  try {
    localStorage.setItem(KEY, enabled ? 'on' : 'off');
  } catch {
    // Preference just won't persist
  }
  // Having found the switch, they don't need the tip
  dismissTip();
  listeners.forEach((l) => l());
};

/** `season` is the current season only while the touches are on */
export function useSeasonalTouches() {
  const on = useSyncExternalStore(subscribe, () => enabled);
  const tip = useSyncExternalStore(subscribe, () => tipSeen);
  return { enabled: on, season: on ? season : null, toggle, tipSeen: tip, dismissTip };
}
