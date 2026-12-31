// Bikram Sambat dates, the same rules as src/mitipatro/core.py and read from
// the same calendar.json, so the page and the API can't disagree.
import table from "../../../src/mitipatro/calendar.json";
import days from "../../../src/mitipatro/national_days.json";

export type BS = { year: number; month: number; day: number };
export type NationalDay = { month: number; day: number; name: string; name_ne: string; since: number };

export const MONTH_DAYS: Record<number, number[]> = Object.fromEntries(Object.entries(table.years).map(([y, m]) => [Number(y), m]));
export const FIRST_YEAR = Math.min(...Object.keys(MONTH_DAYS).map(Number));
export const LAST_YEAR = Math.max(...Object.keys(MONTH_DAYS).map(Number));
export const NATIONAL_DAYS: NationalDay[] = days.days;

export const MONTHS = ["Baisakh", "Jestha", "Asar", "Shrawan", "Bhadra", "Asoj", "Kartik", "Mangsir", "Poush", "Magh", "Falgun", "Chaitra"];
export const MONTHS_NE = ["बैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज", "कात्तिक", "मंसिर", "पुस", "माघ", "फागुन", "चैत"];
export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export const WEEKDAYS_NE = ["आइतबार", "सोमबार", "मंगलबार", "बुधबार", "बिहीबार", "शुक्रबार", "शनिबार"];

const DAY_MS = 86_400_000;
// Dates are handled as whole days since 1970-01-01 (UTC) so time zones and
// daylight saving never shift a day.
const EPOCH = Date.UTC(...isoParts(table.epoch.ad)) / DAY_MS;

const yearStart: Record<number, number> = {};
{
  let n = 0;
  for (let y = FIRST_YEAR; y <= LAST_YEAR; y++) {
    yearStart[y] = n;
    n += MONTH_DAYS[y].reduce((a, b) => a + b, 0);
  }
}
export const LAST_DAY = EPOCH + yearStart[LAST_YEAR] + MONTH_DAYS[LAST_YEAR].reduce((a, b) => a + b, 0) - 1;

function isoParts(iso: string): [number, number, number] {
  const [y, m, d] = iso.split("-").map(Number);
  return [y, m - 1, d];
}

export class OutOfRange extends Error {}

export function daysInMonth(year: number, month: number): number {
  const m = MONTH_DAYS[year];
  if (!m) throw new OutOfRange(`BS ${year} is outside ${FIRST_YEAR}–${LAST_YEAR}`);
  return m[month - 1];
}

export function isValidBS(d: BS): boolean {
  return !!MONTH_DAYS[d.year] && d.month >= 1 && d.month <= 12 && d.day >= 1 && d.day <= daysInMonth(d.year, d.month);
}

/** Days since 1970-01-01 for a BS date. */
export function bsToDays(d: BS): number {
  if (!isValidBS(d)) throw new OutOfRange(`${bsIso(d)} is not a date in the supported range`);
  return EPOCH + yearStart[d.year] + MONTH_DAYS[d.year].slice(0, d.month - 1).reduce((a, b) => a + b, 0) + d.day - 1;
}

export function daysToBS(n: number): BS {
  if (n < EPOCH || n > LAST_DAY) throw new OutOfRange("That date is outside 1943-04-14 to 2034-04-13");
  let rest = n - EPOCH;
  let year = FIRST_YEAR;
  for (;;) {
    const len = MONTH_DAYS[year].reduce((a, b) => a + b, 0);
    if (rest < len) break;
    rest -= len;
    year++;
  }
  let month = 1;
  for (const len of MONTH_DAYS[year]) {
    if (rest < len) break;
    rest -= len;
    month++;
  }
  return { year, month, day: rest + 1 };
}

export const isoToDays = (iso: string) => Date.UTC(...isoParts(iso)) / DAY_MS;
export const daysToIso = (n: number) => new Date(n * DAY_MS).toISOString().slice(0, 10);
export const adToBS = (iso: string) => daysToBS(isoToDays(iso));
export const bsToAd = (d: BS) => daysToIso(bsToDays(d));
/** 0 = Sunday. */
export const weekdayOf = (n: number) => (((n + 4) % 7) + 7) % 7;

export const pad = (n: number) => String(n).padStart(2, "0");
export const bsIso = (d: BS) => `${d.year}-${pad(d.month)}-${pad(d.day)}`;
export const ne = (s: string | number) => String(s).replace(/[0-9]/g, (c) => "०१२३४५६७८९"[Number(c)]);
const toLatin = (s: string) => s.replace(/[०-९]/g, (c) => String("०१२३४५६७८९".indexOf(c)));

/** Reads "2083-09-16", "2083/9/16" or "२०८३-०९-१६". */
export function parseBS(text: string): BS | undefined {
  const m = /^\s*(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\s*$/.exec(toLatin(text));
  if (!m) return undefined;
  const d = { year: +m[1], month: +m[2], day: +m[3] };
  return isValidBS(d) ? d : undefined;
}

export function nationalDays(d: BS): NationalDay[] {
  return NATIONAL_DAYS.filter((n) => n.month === d.month && n.day === d.day && d.year >= n.since);
}

/** Today in Nepal (UTC+5:45), as days since 1970. */
export function todayInNepal(now = Date.now()): number {
  return Math.floor((now + (5 * 60 + 45) * 60_000) / DAY_MS);
}

export function formatBS(d: BS, nepali = false): string {
  const wd = weekdayOf(bsToDays(d));
  return nepali
    ? `${ne(d.day)} ${MONTHS_NE[d.month - 1]} ${ne(d.year)}, ${WEEKDAYS_NE[wd]}`
    : `${d.day} ${MONTHS[d.month - 1]} ${d.year}, ${WEEKDAYS[wd]}`;
}

export function formatAD(n: number): string {
  return new Date(n * DAY_MS).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** The next national day on or after a date, and how many days away. */
export function nextNationalDay(from: number): { date: BS; day: NationalDay; inDays: number } | undefined {
  for (let n = from; n <= Math.min(from + 400, LAST_DAY); n++) {
    const d = daysToBS(n);
    const hit = nationalDays(d)[0];
    if (hit) return { date: d, day: hit, inDays: n - from };
  }
  return undefined;
}
