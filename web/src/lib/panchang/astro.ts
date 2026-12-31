import { Body, EclipticGeoMoon, MoonPhase, Observer, SearchRiseSet, SunPosition } from "astronomy-engine";

/** Panchang times are worked out for Kathmandu. */
export const KATHMANDU = new Observer(27.7172, 85.324, 1400);

const MS_PER_YEAR = 365.25 * 86_400_000;
const J2000 = Date.UTC(2000, 0, 1, 12);

export function normalize(degrees: number): number {
  return ((degrees % 360) + 360) % 360;
}

/**
 * The Lahiri (Chitrapaksha) ayanamsa, the one Nepal's calendar committee
 * uses: 23.857° at J2000, growing with the precession of the equinoxes.
 */
export function ayanamsa(ms: number): number {
  return 23.85675 + ((ms - J2000) / MS_PER_YEAR) * 0.0139663;
}

/** How far the moon is ahead of the sun, 0–360°. Tithis and karanas count this. */
export function elongation(ms: number): number {
  return MoonPhase(new Date(ms));
}

export function siderealMoon(ms: number): number {
  return normalize(EclipticGeoMoon(new Date(ms)).lon - ayanamsa(ms));
}

export function siderealSun(ms: number): number {
  return normalize(SunPosition(new Date(ms)).elon - ayanamsa(ms));
}

/** The next sunrise (direction +1) or sunset (−1) in Kathmandu after a moment. */
export function nextSun(direction: 1 | -1, after: number): number {
  const event = SearchRiseSet(Body.Sun, KATHMANDU, direction, new Date(after), 2);
  if (!event) throw new Error(`No sun ${direction > 0 ? "rise" : "set"} after ${new Date(after).toISOString()}`);
  return event.date.getTime();
}

/**
 * When an angle that only grows (the moon's longitude, say) next reaches a
 * target. Steps forward an hour at a time, then halves the gap to a second.
 */
export function whenReaches(angle: (ms: number) => number, target: number, from: number): number {
  const behind = (ms: number) => normalize(angle(ms) - target + 180) - 180 < 0;
  let lo = from;
  let hi = from;
  for (let hours = 0; behind(hi); hours++) {
    if (hours > 96) throw new Error(`Angle never reached ${target}° after ${new Date(from).toISOString()}`);
    lo = hi;
    hi += 3_600_000;
  }
  while (hi - lo > 1000) {
    const mid = (lo + hi) / 2;
    if (behind(mid)) lo = mid;
    else hi = mid;
  }
  return hi;
}
