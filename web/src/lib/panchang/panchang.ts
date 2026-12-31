import { type DayNumber, weekday } from "../calendar";
import { elongation, nextSun, siderealMoon, siderealSun, whenReaches } from "./astro";

const MS_PER_DAY = 86_400_000;
const NEPAL_OFFSET_MS = (5 * 60 + 45) * 60_000;
const NAKSHATRA_SPAN = 360 / 27;

/** One limb of the panchang: which one it is, and when it ends (ms since 1970). */
export type Period = { index: number; endsAt: number };

export type TimeRange = { start: number; end: number };

export type Panchang = {
  sunrise: number;
  sunset: number;
  /** Each limb from sunrise to the next sunrise: usually one or two periods. */
  tithis: Period[];
  nakshatras: Period[];
  yogas: Period[];
  karanas: Period[];
  rahuKaal: TimeRange;
  yamaganda: TimeRange;
  gulika: TimeRange;
  abhijit: TimeRange;
  brahmaMuhurta: TimeRange;
};

// Which eighth of the daytime each period takes, Sunday first.
const RAHU = [8, 2, 7, 5, 6, 4, 3];
const YAMAGANDA = [5, 4, 3, 2, 1, 7, 6];
const GULIKA = [7, 6, 5, 4, 3, 2, 1];

/**
 * The panchang of a civil day in Nepal, as reckoned at sunrise in Kathmandu.
 * Days begin at sunrise in the Hindu calendar, so the limbs in force then
 * name the day; periods that end before the next sunrise follow them.
 */
export function panchang(day: DayNumber): Panchang {
  const midnight = day * MS_PER_DAY - NEPAL_OFFSET_MS;
  const sunrise = nextSun(1, midnight);
  const sunset = nextSun(-1, sunrise);
  const nextSunrise = nextSun(1, sunset);
  const previousSunset = nextSun(-1, midnight - MS_PER_DAY / 2);

  const yogaAngle = (ms: number) => siderealSun(ms) + siderealMoon(ms);
  const daytime = sunset - sunrise;
  const eighth = (n: number) => ({ start: sunrise + ((n - 1) * daytime) / 8, end: sunrise + (n * daytime) / 8 });
  const muhurta = daytime / 15;
  const nightMuhurta = (sunrise - previousSunset) / 15;
  const wd = weekday(day);

  return {
    sunrise,
    sunset,
    tithis: periods(sunrise, nextSunrise, elongation, 12, 30),
    nakshatras: periods(sunrise, nextSunrise, siderealMoon, NAKSHATRA_SPAN, 27),
    yogas: periods(sunrise, nextSunrise, yogaAngle, NAKSHATRA_SPAN, 27),
    karanas: periods(sunrise, nextSunrise, elongation, 6, 60),
    rahuKaal: eighth(RAHU[wd]),
    yamaganda: eighth(YAMAGANDA[wd]),
    gulika: eighth(GULIKA[wd]),
    abhijit: { start: sunrise + 7 * muhurta, end: sunrise + 8 * muhurta },
    brahmaMuhurta: { start: sunrise - 2 * nightMuhurta, end: sunrise - nightMuhurta },
  };
}

const tithiCache = new Map<DayNumber, number>();

/**
 * The tithi at sunrise (0–29): cheaper than a full panchang, for calendar
 * grids. Cached, since a day's answer never changes.
 */
export function sunriseTithi(day: DayNumber): number {
  let tithi = tithiCache.get(day);
  if (tithi === undefined) {
    const sunrise = nextSun(1, day * MS_PER_DAY - NEPAL_OFFSET_MS);
    tithi = Math.floor(elongation(sunrise) / 12);
    tithiCache.set(day, tithi);
  }
  return tithi;
}

function periods(from: number, until: number, angle: (ms: number) => number, span: number, count: number): Period[] {
  const out: Period[] = [];
  let at = from;
  let index = Math.floor((((angle(at) % 360) + 360) % 360) / span);
  do {
    const endsAt = whenReaches(angle, ((index + 1) % count) * span, at);
    out.push({ index, endsAt });
    at = endsAt + 1000;
    index = (index + 1) % count;
  } while (at < until);
  return out;
}
