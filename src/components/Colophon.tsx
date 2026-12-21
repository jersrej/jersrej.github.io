import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { poses } from '../data/idleSprites';
import { Dialog } from './Dialog';

interface ColophonProps {
  onClose: () => void;
}

const Part = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="border-t border-line pt-4">
    <h3 className="eyebrow">{title}</h3>
    <div className="mt-2 space-y-2 text-sm leading-relaxed text-muted [&_strong]:font-medium [&_strong]:text-ink">
      {children}
    </div>
  </section>
);

/**
 * How the site is put together, for the curious. Loaded on demand from the
 * contact slide or the command menu.
 */
export default function Colophon({ onClose }: ColophonProps) {
  return (
    <Dialog
      open
      onClose={onClose}
      label="How I built this"
      className="w-[min(40rem,calc(100vw-2rem))]!"
    >
      <div className="flex max-h-[calc(100dvh-4rem)] flex-col">
        <div className="flex items-start justify-between gap-4 p-5 pb-3">
          <div>
            <h2 className="display text-3xl">How I built this</h2>
            <p className="mt-2 text-sm text-muted">
              A portfolio is a project too, so here's what's under the hood.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            data-autofocus
            className="-m-2 flex size-9 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:text-ink"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        {/* Focusable so it scrolls from the keyboard */}
        <div tabIndex={0} className="min-h-0 space-y-5 overflow-y-auto px-5 pb-5">
          <Part title="Stack">
            <p>
              <strong>React 19, TypeScript, Vite and Tailwind CSS 4</strong>, hosted on GitHub
              Pages. No UI library: every component is written for this site, with Lucide for icons.
              Two variable fonts, Instrument Sans and Martian Mono, cover every weight and width.
            </p>
          </Part>

          <Part title="One page, two views">
            <p>
              The same sections render as a <strong>slide deck</strong> (keyboard, wheel, swipe,
              auto play) or a <strong>long scrolling page</strong>. Both are driven by the URL hash,
              so every slide is linkable and switching views keeps your place. Printing switches to
              the long page on its own.
            </p>
          </Part>

          <Part title="The idle scene">
            <p>
              Leave the page alone for a minute and pixel me goes about the day:{' '}
              <strong>{Object.keys(poses).length} poses</strong>, picked to match your local time.
              The sprite sheets are sliced into WebP strips by a small Swift script and animated by
              stepping the background position. Thought bubbles, Z's and seasonal props are pixel
              art drawn in code, one SVG rectangle per run of pixels.
            </p>
          </Part>

          <Part title="Looks, sound and secrets">
            <p>
              Themes, looks and accent colors are <strong>CSS custom properties</strong> keyed off
              attributes on the page, applied before the first paint so nothing flashes. Sounds are
              synthesized with the <strong>Web Audio API</strong>, so there are no audio files.
            </p>
            <p>
              Achievements live in a tiny store read through <code>useSyncExternalStore</code>, so
              the game, the idle scene, the terminal and even printing can unlock one without
              passing callbacks around. Easter eggs, the game and this page load only when opened.
            </p>
          </Part>

          <Part title="Accessibility and speed">
            <p>
              Dialogs are native <code>&lt;dialog&gt;</code> elements, everything works from the
              keyboard, and every animation respects reduced motion. Each look and accent color is
              checked with axe for contrast. Lighthouse scores 99 for performance and 100 for
              accessibility, best practices and SEO on desktop.
            </p>
            <p>Analytics are cookieless (GoatCounter), so there's no cookie banner.</p>
          </Part>
        </div>
      </div>
    </Dialog>
  );
}
