let context: AudioContext | undefined;

type AudioSessionNavigator = Navigator & { audioSession?: { type: string } };

const getContext = () => {
  if (!context) {
    // iOS routes Web Audio through the ringer by default, so the silent switch
    // mutes it; the "playback" session plays like media instead (Safari 16.4+)
    const session = (navigator as AudioSessionNavigator).audioSession;
    if (session) session.type = 'playback';
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    context = new Ctor();
  }
  return context;
};

/**
 * A menu-cursor blip in the spirit of Suikoden II's: a soft square-wave pip
 * that steps up in pitch, synthesized so there is no audio file to load.
 */
const blip = (ctx: AudioContext) => {
  const now = ctx.currentTime;
  const oscillator = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  oscillator.type = 'square';
  oscillator.frequency.setValueAtTime(1568, now);
  oscillator.frequency.setValueAtTime(2093, now + 0.018);

  // Take the edge off the square wave so it reads as a pip, not a buzz
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(3800, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.035, now + 0.002);
  gain.gain.setValueAtTime(0.035, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.07);

  oscillator.connect(filter).connect(gain).connect(ctx.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.075);
};

/** One square-wave note, filtered like the blip, for the short jingles below */
const note = (ctx: AudioContext, frequency: number, at: number, length: number) => {
  const start = ctx.currentTime + at;
  const oscillator = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  oscillator.type = 'square';
  oscillator.frequency.setValueAtTime(frequency, start);
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(3200, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(0.03, start + 0.004);
  gain.gain.setValueAtTime(0.03, start + length * 0.6);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + length);

  oscillator.connect(filter).connect(gain).connect(ctx.destination);
  oscillator.start(start);
  oscillator.stop(start + length + 0.01);
};

type Notes = [frequency: number, at: number, length: number][];

// Achievement: a rising C major arpeggio that lands on a held high C
const JINGLE: Notes = [
  [1047, 0, 0.08],
  [1319, 0.08, 0.08],
  [1568, 0.16, 0.08],
  [2093, 0.24, 0.3]
];

// Switching to the Retro look: a quick console power-on, low to high
const POWER_ON: Notes = [
  [262, 0, 0.06],
  [523, 0.06, 0.06],
  [1047, 0.12, 0.06],
  [2093, 0.18, 0.18]
];

/** Whether the visitor has the sound on (the toggle in the header) */
export const soundOn = () => {
  try {
    return localStorage.getItem('sound') === 'on';
  } catch {
    return false;
  }
};

/** Same gate as playTick: only plays if audio is running or resumes at once */
const play = (sound: (ctx: AudioContext) => void) => {
  try {
    const ctx = getContext();
    if (ctx.state === 'running') return sound(ctx);

    const requested = performance.now();
    void ctx.resume().then(() => {
      if (performance.now() - requested < 150) sound(ctx);
    });
  } catch {
    // Audio is unavailable; everything works without it
  }
};

const sequence = (notes: Notes) => (ctx: AudioContext) =>
  notes.forEach(([frequency, at, length]) => note(ctx, frequency, at, length));

/** Plays when an achievement unlocks, if the sound is on */
export const playJingle = () => {
  if (soundOn()) play(sequence(JINGLE));
};

/** Plays when the Retro look is switched on, if the sound is on */
export const playPowerOn = () => {
  if (soundOn()) play(sequence(POWER_ON));
};

/**
 * Plays the navigation sound. While the browser is still holding audio back,
 * the tick plays only if resuming succeeds straight away, so blocked ticks
 * never pile up and burst out later.
 */
export const playTick = () => play(blip);

/** Call from a user gesture (click, tap, key press) so later ticks can play */
export const unlockAudio = () => {
  try {
    const ctx = getContext();
    void ctx.resume();
    // Older iOS only unlocks once something actually plays inside the gesture
    const source = ctx.createBufferSource();
    source.buffer = ctx.createBuffer(1, 1, 22050);
    source.connect(ctx.destination);
    source.start(0);
  } catch {
    // Audio is unavailable
  }
};

// Events browsers accept as user activation; pointerdown and touchstart are not on iOS
const gestureEvents = ['pointerup', 'touchend', 'click', 'keydown'] as const;

/**
 * Unlocks audio on the visitor's next interaction with the page, so a sound
 * preference saved on an earlier visit works without toggling it again.
 * Returns a cleanup function.
 */
export const unlockOnFirstGesture = () => {
  const handler = () => {
    unlockAudio();
    if (context?.state === 'running') stop();
  };
  const stop = () => gestureEvents.forEach((e) => window.removeEventListener(e, handler, true));

  gestureEvents.forEach((e) => window.addEventListener(e, handler, true));
  return stop;
};
