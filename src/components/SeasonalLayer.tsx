import { useEffect, useState, type CSSProperties } from 'react';
import { candle, flower, ghost, heart, lantern, palaspas, parol, sun } from '../data/idleSprites';
import type { AchievementId } from '../data/achievements';
import { unlock } from '../utils/achievements';
import type { Season } from '../utils/season';
import { PixelSprite } from './PixelSprite';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const random = (min: number, max: number) => min + Math.random() * (max - min);

// A ghost drifts across now and then; catching one earns `trick-or-treat`
const FIRST_GHOST_MS = 6000;
const GHOST_GAP_MS: [number, number] = [20_000, 35_000];

type Ghost = { id: number; top: number; leftward: boolean };

const Ghosts = () => {
  const [still] = useState(reducedMotion);
  const [current, setCurrent] = useState<Ghost | null>(null);
  const [caught, setCaught] = useState(false);
  // Counts ghosts so each one remounts and restarts its drift
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (still || current) return;
    const timer = setTimeout(
      () => {
        setCount((n) => n + 1);
        setCaught(false);
        setCurrent({ id: count + 1, top: random(15, 65), leftward: Math.random() < 0.5 });
      },
      count === 0 ? FIRST_GHOST_MS : random(...GHOST_GAP_MS)
    );
    return () => clearTimeout(timer);
  }, [still, current, count]);

  const catchGhost = () => {
    setCaught(true);
    unlock('trick-or-treat');
  };

  // With reduced motion, one ghost peeks from the corner instead of drifting past
  if (still) {
    return caught ? null : (
      <div
        onClick={catchGhost}
        className="pointer-events-auto fixed bottom-24 left-4 z-40 w-9 cursor-pointer opacity-80"
      >
        <PixelSprite rows={ghost} />
      </div>
    );
  }

  if (!current) return null;
  return (
    <div
      key={current.id}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) setCurrent(null);
      }}
      style={{ top: `${current.top}%` }}
      className={`ghost-drift pointer-events-none fixed left-0 z-40 ${current.leftward ? 'ghost-leftward' : ''}`}
    >
      <div
        onClick={catchGhost}
        className={`pointer-events-auto w-10 cursor-pointer md:w-12 ${caught ? 'ghost-caught' : 'ghost-bob'}`}
        onAnimationEnd={(e) => {
          e.stopPropagation();
          if (caught) setCurrent(null);
        }}
      >
        <PixelSprite rows={ghost} className={current.leftward ? '-scale-x-100' : ''} />
      </div>
    </div>
  );
};

// The things you can tap in a season are small, so each one earns its achievement on a tap
const tap = (id: AchievementId) => () => unlock(id);

const HEARTS = Array.from({ length: 16 }, () => ({
  left: random(0, 100),
  width: random(14, 26),
  duration: random(10, 18),
  delay: -random(0, 18),
  drift: random(-40, 40)
}));

// Hearts drift up the page for the week of Valentine's Day; tap one to pop it
const Hearts = () => {
  const [popped, setPopped] = useState<number[]>([]);
  if (reducedMotion()) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {HEARTS.map((h, i) =>
        popped.includes(i) ? null : (
          <span
            key={i}
            className="heart pointer-events-auto cursor-pointer"
            onClick={() => {
              unlock('heart-pop');
              setPopped((p) => [...p, i]);
            }}
            style={
              {
                left: `${h.left}%`,
                width: h.width,
                animationDuration: `${h.duration}s`,
                animationDelay: `${h.delay}s`,
                '--drift': `${h.drift}px`
              } as CSSProperties
            }
          >
            <PixelSprite rows={heart} className="block h-auto w-full" />
          </span>
        )
      )}
    </div>
  );
};

// A sun rising from the corner: the hot, dry months
const Sun = () => (
  <div
    onClick={tap('tag-init')}
    className="sun pointer-events-auto fixed -top-6 -right-6 z-40 w-20 cursor-pointer opacity-80 md:w-28"
  >
    <PixelSprite rows={sun} className="block h-auto w-full" />
  </div>
);

const FLOWERS = Array.from({ length: 14 }, () => ({
  left: random(0, 100),
  width: random(12, 20),
  duration: random(12, 20),
  delay: -random(0, 20),
  drift: random(-60, 60)
}));

// Sampaguita petals fall through May, for Flores de Mayo
const Flowers = () => {
  const [picked, setPicked] = useState<number[]>([]);
  if (reducedMotion()) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {FLOWERS.map((f, i) =>
        picked.includes(i) ? null : (
          <span
            key={i}
            className="flower pointer-events-auto cursor-pointer"
            onClick={() => {
              unlock('flores-de-mayo');
              setPicked((p) => [...p, i]);
            }}
            style={
              {
                left: `${f.left}%`,
                width: f.width,
                animationDuration: `${f.duration}s`,
                animationDelay: `${f.delay}s`,
                '--drift': `${f.drift}px`
              } as CSSProperties
            }
          >
            <PixelSprite rows={flower} className="block h-auto w-full" />
          </span>
        )
      )}
    </div>
  );
};

// Banderitas, the bunting strung up for Independence Day, in the flag's colors
const BUNTING = ['#0038a8', '#ce1126', '#fcd116'];

const Bunting = () => (
  <div className="pointer-events-none fixed inset-x-0 top-0 z-40">
    <div className="absolute inset-x-0 top-0 h-px bg-muted/50" />
    <div className="flex justify-between px-2">
      {Array.from({ length: 24 }, (_, i) => (
        <span
          key={i}
          onClick={tap('mabuhay')}
          className="bunting pointer-events-auto cursor-pointer"
          style={{ background: BUNTING[i % 3], animationDelay: `${(i % 6) * -0.5}s` }}
        />
      ))}
    </div>
  </div>
);

const DROPS = Array.from({ length: 44 }, () => ({
  left: random(0, 100),
  height: random(10, 20),
  duration: random(0.8, 1.5),
  delay: -random(0, 1.5)
}));

// The rains of July and August. Stay a while and it counts as a class suspension.
const STAY_MS = 20_000;

const Rain = () => {
  const [still] = useState(reducedMotion);
  useEffect(() => {
    if (still) return;
    const timer = setTimeout(() => unlock('walang-pasok'), STAY_MS);
    return () => clearTimeout(timer);
  }, [still]);

  if (still) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {DROPS.map((d, i) => (
        <span
          key={i}
          className="raindrop"
          style={{
            left: `${d.left}%`,
            height: d.height,
            animationDuration: `${d.duration}s`,
            animationDelay: `${d.delay}s`
          }}
        />
      ))}
    </div>
  );
};

// Candles in the corners for Undas, when families light them for their dead
const CANDLES = [
  { left: 14, delay: 0 },
  { left: 38, delay: -0.7 },
  { right: 14, delay: -1.3 },
  { right: 38, delay: -0.4 }
];

const Candles = () => (
  <div className="pointer-events-none fixed inset-0 z-40">
    {CANDLES.map(({ delay, ...side }, i) => (
      <span
        key={i}
        onClick={tap('kandila')}
        className="candle pointer-events-auto absolute bottom-0 w-4 cursor-pointer md:w-5"
        style={{ ...side, animationDelay: `${delay}s` }}
      >
        <PixelSprite rows={candle} className="block h-auto w-full" />
      </span>
    ))}
  </div>
);

// Parol lanterns, then a string of lights once December comes: the Philippine Christmas.
// In the "ber" months before that there is just the first parol.
const LIGHTS = ['#e5484d', '#ffd34d', '#3f8f3a', '#6aa6ff'];

const Parols = ({ full }: { full: boolean }) => (
  <div className="pointer-events-none fixed inset-x-0 top-0 z-40">
    {full && (
      <>
        <div className="absolute inset-x-0 top-[3px] h-px bg-muted/50" />
        <div className="flex justify-between px-2">
          {Array.from({ length: 24 }, (_, i) => {
            const color = LIGHTS[i % LIGHTS.length];
            return (
              <span
                key={i}
                className="light"
                style={{
                  background: color,
                  boxShadow: `0 0 8px 2px ${color}`,
                  animationDelay: `${(i % 4) * -0.45}s`
                }}
              />
            );
          })}
        </div>
      </>
    )}
    <div
      onClick={tap(full ? 'parol' : 'ber-months')}
      className="hanging pointer-events-auto absolute top-0 left-[5%] cursor-pointer"
    >
      <span className="mx-auto block h-6 w-px bg-muted/60" />
      <PixelSprite rows={parol} className="block h-auto w-10 md:w-14" />
    </div>
    {full && (
      <div
        onClick={tap('parol')}
        className="hanging pointer-events-auto absolute top-0 right-[7%] cursor-pointer"
        style={{ animationDelay: '-2s' }}
      >
        <span className="mx-auto block h-10 w-px bg-muted/60" />
        <PixelSprite
          rows={parol}
          className="block h-auto w-9 [filter:hue-rotate(190deg)] md:w-12"
        />
      </div>
    )}
  </div>
);

// Red lanterns hang for a few days around Chinese New Year
const LANTERNS = [
  { left: '8%', string: 'h-5', delay: 0 },
  { left: '47%', string: 'h-8', delay: -1.5 },
  { left: '88%', string: 'h-6', delay: -3 }
];

const Lanterns = () => (
  <div className="pointer-events-none fixed inset-x-0 top-0 z-40">
    {LANTERNS.map((l) => (
      <div
        key={l.left}
        onClick={tap('gong-xi')}
        className="hanging pointer-events-auto absolute top-0 cursor-pointer"
        style={{ left: l.left, animationDelay: `${l.delay}s` }}
      >
        <span className={`mx-auto block w-px bg-muted/60 ${l.string}`} />
        <PixelSprite rows={lantern} className="block h-auto w-8 md:w-10" />
      </div>
    ))}
  </div>
);

// Holy Week is kept still and quiet: a violet band and two palm fronds (palaspas)
const HolyWeek = () => (
  <div className="pointer-events-none fixed inset-x-0 top-0 z-40">
    <div className="h-1 bg-[#6b3fc6]" />
    <div className="absolute top-2 right-3 flex w-14 gap-0.5 md:w-16">
      <PixelSprite rows={palaspas} className="block h-auto w-full" />
      <PixelSprite rows={palaspas} className="block h-auto w-full -scale-x-100" />
    </div>
  </div>
);

// Fireworks for the first moments of a visit, then they stop so the page can be read
const FIREWORKS_MS = 15_000;
const BURST_EVERY_MS = 1400;
const SPARKS = 14;
const COLORS = ['#ffd34d', '#ff7eb0', '#6aa6ff', '#66d17a', '#ff7a33'];

type Burst = { id: number; x: number; y: number; color: string };

const Fireworks = () => {
  const [bursts, setBursts] = useState<Burst[]>([]);

  useEffect(() => {
    if (reducedMotion()) return;
    let id = 0;
    const timer = setInterval(() => {
      id++;
      const burst = {
        id,
        x: random(10, 90),
        y: random(10, 45),
        color: COLORS[id % COLORS.length]
      };
      setBursts((b) => [...b.slice(-3), burst]);
    }, BURST_EVERY_MS);
    const stop = setTimeout(() => {
      clearInterval(timer);
      // They stayed for the whole show
      unlock('torotot');
    }, FIREWORKS_MS);
    return () => {
      clearInterval(timer);
      clearTimeout(stop);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {bursts.map((b) => (
        <span key={b.id} className="absolute" style={{ left: `${b.x}%`, top: `${b.y}%` }}>
          {Array.from({ length: SPARKS }, (_, i) => {
            const angle = (i / SPARKS) * Math.PI * 2;
            return (
              <span
                key={i}
                className="spark"
                style={
                  {
                    '--spark': b.color,
                    '--dx': `${Math.cos(angle) * 90}px`,
                    '--dy': `${Math.sin(angle) * 90}px`
                  } as CSSProperties
                }
              />
            );
          })}
        </span>
      ))}
    </div>
  );
};

/**
 * Decoration for the current season, layered over the page and under dialogs.
 * Purely decorative: hidden from assistive tech, and never in the way of a
 * click except the small things that can be tapped for an achievement.
 */
export default function SeasonalLayer({ season }: { season: Season }) {
  return (
    <div aria-hidden="true" className="print:hidden">
      {season === 'holy-week' && <HolyWeek />}
      {season === 'chinese-new-year' && <Lanterns />}
      {season === 'valentines' && <Hearts />}
      {season === 'summer' && <Sun />}
      {season === 'flores-de-mayo' && <Flowers />}
      {season === 'independence' && <Bunting />}
      {season === 'rainy' && <Rain />}
      {season === 'ber-months' && <Parols full={false} />}
      {season === 'halloween' && <Ghosts />}
      {season === 'undas' && <Candles />}
      {season === 'christmas' && <Parols full />}
      {season === 'new-year' && <Fireworks />}
    </div>
  );
}
