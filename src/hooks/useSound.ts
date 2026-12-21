import { useEffect, useState } from 'react';
import { playTick, soundOn, unlockAudio, unlockOnFirstGesture } from '../utils/sound';

/**
 * Navigation sound preference. Off unless the visitor turns it on.
 */
export function useSound() {
  const [enabled, setEnabled] = useState(soundOn);

  // A saved "on" needs a fresh gesture on this visit before audio can play
  useEffect(() => {
    if (enabled) return unlockOnFirstGesture();
  }, [enabled]);

  const toggle = () => {
    const next = !enabled;
    setEnabled(next);
    try {
      localStorage.setItem('sound', next ? 'on' : 'off');
    } catch {
      // Preference just won't persist
    }
    if (next) {
      unlockAudio();
      // Preview the sound so the visitor knows what they switched on
      setTimeout(playTick, 60);
    }
  };

  return { enabled, toggle };
}
