import { useEffect, useState } from 'react';

// Let the page settle before pointing at anything
const DELAY_MS = 2500;

interface SeasonalTipProps {
  /** The season that is on, e.g. "Christmas" */
  label: string;
  onKeep: () => void;
  onTurnOff: () => void;
}

/**
 * A one-time pointer under the header's seasonal switch, for a visitor's first
 * season. It doesn't take focus, and Escape or either button dismisses it.
 */
export const SeasonalTip = ({ label, onKeep, onTurnOff }: SeasonalTipProps) => {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setReady(true), DELAY_MS);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!ready) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onKeep();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [ready, onKeep]);

  if (!ready) return null;
  return (
    <div
      role="status"
      className="absolute top-full right-0 z-30 mt-2 w-[min(17rem,calc(100vw-2.5rem))] rounded-lg border border-line bg-surface p-4 text-ink shadow-2xl"
    >
      <span
        aria-hidden="true"
        className="absolute -top-1.5 right-3 size-3 rotate-45 border-t border-l border-line bg-surface"
      />
      <p className="text-sm font-medium">{label} touches are on</p>
      <p className="mt-1 text-xs leading-relaxed text-muted">
        The site dresses up for Philippine holidays. Use this button to turn it off, any time.
      </p>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={onKeep} className="btn btn-primary flex-1 justify-center">
          Keep them
        </button>
        <button type="button" onClick={onTurnOff} className="btn flex-1 justify-center">
          Turn off
        </button>
      </div>
    </div>
  );
};
