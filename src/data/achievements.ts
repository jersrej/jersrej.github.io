import type { Season } from '../utils/season';

export type AchievementId =
  | 'palette'
  | 'konami'
  | 'exterminator'
  | 'sat-still'
  | 'whole-day'
  | 'grand-tour'
  | 'dress-up'
  | 'paper-trail'
  | 'night-owl'
  | 'root'
  | 'trick-or-treat'
  | 'heart-pop'
  | 'tag-init'
  | 'flores-de-mayo'
  | 'mabuhay'
  | 'walang-pasok'
  | 'ber-months'
  | 'kandila'
  | 'parol'
  | 'torotot'
  | 'gong-xi';

export type Achievement = {
  id: AchievementId;
  title: string;
  /** How it was earned, shown once unlocked */
  description: string;
  /** A nudge shown while it's still locked */
  hint: string;
  /**
   * Only earnable during a season (see utils/season). Listed once earned or
   * while its season is on, and not needed for 100%.
   */
  season?: Season;
};

/** Squashing this many bugs in one Bug Hunter run earns `exterminator` */
export const EXTERMINATOR_SCORE = 15;

export const achievements: Achievement[] = [
  {
    id: 'palette',
    title: 'Power user',
    description: 'Opened the command menu.',
    hint: 'Every good app has a ⌘K.'
  },
  {
    id: 'grand-tour',
    title: 'Grand tour',
    description: 'Visited every slide.',
    hint: 'See it all.'
  },
  {
    id: 'dress-up',
    title: 'Dress-up',
    description: 'Changed the look or the accent color.',
    hint: 'Try on a different outfit.'
  },
  {
    id: 'konami',
    title: '↑↑↓↓←→←→BA',
    description: 'Entered the Konami code.',
    hint: 'A classic cheat code.'
  },
  {
    id: 'exterminator',
    title: 'Exterminator',
    description: `Squashed ${EXTERMINATOR_SCORE} bugs in one run of Bug Hunter. Unlocks the Retro look.`,
    hint: `Squash ${EXTERMINATOR_SCORE} bugs in one run.`
  },
  {
    id: 'sat-still',
    title: 'Sat still',
    description: 'Let the idle scene start on its own.',
    hint: 'Leave the page alone for a minute.'
  },
  {
    id: 'whole-day',
    title: 'A day in the life',
    description: 'Watched a whole day of the idle scene, up to waking up. Unlocks the Retro look.',
    hint: 'Stay until morning.'
  },
  {
    id: 'paper-trail',
    title: 'Paper trail',
    description: 'Printed the portfolio.',
    hint: 'Some people still like paper.'
  },
  {
    id: 'night-owl',
    title: 'Night owl',
    description: 'Visited between midnight and 4 a.m.',
    hint: 'Come back very late.'
  },
  {
    id: 'root',
    title: 'Root access',
    description: 'Tried sudo in the hidden terminal.',
    hint: 'There is a shell somewhere. Press a key near Esc.'
  },
  {
    id: 'trick-or-treat',
    title: 'Trick or treat',
    description: 'Caught a ghost on Halloween.',
    hint: 'Something drifts by around Halloween.',
    season: 'halloween'
  },
  {
    id: 'heart-pop',
    title: 'Heart to heart',
    description: "Popped a heart on Valentine's.",
    hint: "Something sweet floats up around Valentine's.",
    season: 'valentines'
  },
  {
    id: 'tag-init',
    title: 'Tag-init',
    description: 'Said hello to the summer sun.',
    hint: 'It gets hot in March and April.',
    season: 'summer'
  },
  {
    id: 'flores-de-mayo',
    title: 'Flores de Mayo',
    description: 'Picked a flower in May.',
    hint: 'Flowers fall through May.',
    season: 'flores-de-mayo'
  },
  {
    id: 'mabuhay',
    title: 'Mabuhay!',
    description: 'Tugged the bunting on Independence Day.',
    hint: 'Look up, near June 12.',
    season: 'independence'
  },
  {
    id: 'walang-pasok',
    title: 'Walang pasok',
    description: 'Stayed in while it rained.',
    hint: 'It pours in July and August. Stay a while.',
    season: 'rainy'
  },
  {
    id: 'ber-months',
    title: 'Ber months',
    description: 'Spotted the first parol of the year.',
    hint: 'It begins on September 1.',
    season: 'ber-months'
  },
  {
    id: 'kandila',
    title: 'Kandila',
    description: 'Stopped by a candle on Undas.',
    hint: 'Look to the corners on November 1.',
    season: 'undas'
  },
  {
    id: 'parol',
    title: 'Parol season',
    description: 'Tapped a parol in December.',
    hint: 'Lanterns hang from the top in December.',
    season: 'christmas'
  },
  {
    id: 'torotot',
    title: 'Torotot!',
    description: 'Stayed for the New Year fireworks.',
    hint: 'Stay a while around New Year.',
    season: 'new-year'
  },
  {
    id: 'gong-xi',
    title: 'Gong xi fa cai',
    description: 'Tapped a lantern on Chinese New Year.',
    hint: 'Red lanterns hang for a few days.',
    season: 'chinese-new-year'
  }
];

/** The achievements that count toward 100%: every one that isn't seasonal */
export const coreAchievements = achievements.filter((a) => !a.season);

/** Earning either of these unlocks the Retro look */
export const RETRO_UNLOCKS: AchievementId[] = ['exterminator', 'whole-day'];
