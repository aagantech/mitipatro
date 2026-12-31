/**
 * A date as a whole number of days since 1970-01-01. Working in whole days
 * keeps time zones and daylight saving from ever shifting a date.
 */
export type DayNumber = number;

const MS_PER_DAY = 86_400_000;
const NEPAL_OFFSET_MS = (5 * 60 + 45) * 60_000; // UTC+5:45, no daylight saving

export function dayFromIso(iso: string): DayNumber {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d) / MS_PER_DAY;
}

export function isoFromDay(day: DayNumber): string {
  return new Date(day * MS_PER_DAY).toISOString().slice(0, 10);
}

/** The calendar date in UTC for a day, for Intl formatting and field values. */
export function utcDate(day: DayNumber): Date {
  return new Date(day * MS_PER_DAY);
}

export function dayFromParts(year: number, month: number, date: number): DayNumber {
  return Date.UTC(year, month - 1, date) / MS_PER_DAY;
}

/** 0 = Sunday … 6 = Saturday. 1970-01-01 was a Thursday. */
export function weekday(day: DayNumber): number {
  return (((day + 4) % 7) + 7) % 7;
}

export function todayInNepal(now: number = Date.now()): DayNumber {
  return Math.floor((now + NEPAL_OFFSET_MS) / MS_PER_DAY);
}

/** Milliseconds until the date changes in Nepal. */
export function msUntilNextNepalDay(now: number = Date.now()): number {
  return (todayInNepal(now) + 1) * MS_PER_DAY - NEPAL_OFFSET_MS - now;
}

export function daysInGregorianMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}
