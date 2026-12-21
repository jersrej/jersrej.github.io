/**
 * Seasonal touches switch themselves on by the visitor's date, so there is
 * nothing to remember to turn on or off. They follow the Philippine calendar.
 * `?season=<name>` previews one out of season (any name in `seasons` below).
 */
export type Season =
  | 'holy-week'
  | 'chinese-new-year'
  | 'valentines'
  | 'summer'
  | 'flores-de-mayo'
  | 'independence'
  | 'rainy'
  | 'ber-months'
  | 'halloween'
  | 'undas'
  | 'christmas'
  | 'new-year';

const seasons: Season[] = [
  'holy-week',
  'chinese-new-year',
  'valentines',
  'summer',
  'flores-de-mayo',
  'independence',
  'rainy',
  'ber-months',
  'halloween',
  'undas',
  'christmas',
  'new-year'
];

/** How each season is named to the visitor */
export const seasonLabels: Record<Season, string> = {
  'holy-week': 'Holy Week',
  'chinese-new-year': 'Chinese New Year',
  valentines: "Valentine's",
  summer: 'Summer',
  'flores-de-mayo': 'Flores de Mayo',
  independence: 'Independence Day',
  rainy: 'Rainy season',
  'ber-months': 'Ber months',
  halloween: 'Halloween',
  undas: 'Undas',
  christmas: 'Christmas',
  'new-year': 'New Year'
};

/** Chinese New Year moves with the lunar calendar: [month, day] by year */
const chineseNewYear: Record<number, [number, number]> = {
  2026: [2, 17],
  2027: [2, 6],
  2028: [1, 26],
  2029: [2, 13],
  2030: [2, 3],
  2031: [1, 23],
  2032: [2, 11],
  2033: [1, 31],
  2034: [2, 19],
  2035: [2, 8]
};

// Whole days since 1970, so dates compare without time zones or clock times
const dayNumber = (year: number, month: number, day: number) =>
  Math.floor(Date.UTC(year, month - 1, day) / 86_400_000);

/** Easter Sunday for a year (the Meeus/Jones/Butcher algorithm) */
const easter = (year: number) => {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31);
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return dayNumber(year, month, day);
};

const byDate = (date: Date): Season | null => {
  const year = date.getFullYear();
  const month = date.getMonth() + 1;
  const today = dayNumber(year, month, date.getDate());

  // Palm Sunday through Holy Saturday. It moves every year, and it stays quiet.
  const easterDay = easter(year);
  if (today >= easterDay - 7 && today < easterDay) return 'holy-week';

  // The eve through the second day
  const cny = chineseNewYear[year];
  if (cny) {
    const offset = today - dayNumber(year, cny[0], cny[1]);
    if (offset >= -1 && offset <= 2) return 'chinese-new-year';
  }

  // Month and day as one number, so Feb 14 is 214
  const md = month * 100 + date.getDate();
  if (md >= 207 && md <= 214) return 'valentines';
  // The hot, dry months
  if (md >= 301 && md <= 430) return 'summer';
  // Flores de Mayo: flowers for the whole of May
  if (md >= 501 && md <= 531) return 'flores-de-mayo';
  // Independence Day is June 12; bunting goes up the week before
  if (md >= 607 && md <= 612) return 'independence';
  // Habagat, the southwest monsoon
  if (md >= 701 && md <= 831) return 'rainy';
  if (md >= 1024 && md <= 1031) return 'halloween';
  // All Saints' and All Souls' Day: candles at the graves
  if (md >= 1101 && md <= 1102) return 'undas';
  // The "ber" months: Christmas starts on September 1 here, and builds from there
  if ((md >= 901 && md <= 1023) || (md >= 1103 && md <= 1130)) return 'ber-months';
  // Parol season; Simbang Gabi runs Dec 16 to 24
  if (md >= 1201 && md <= 1229) return 'christmas';
  if (md >= 1230 || md <= 103) return 'new-year';
  return null;
};

const preview = new URLSearchParams(window.location.search).get('season') as Season;

export const season: Season | null = seasons.includes(preview) ? preview : byDate(new Date());
