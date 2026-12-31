import type { DayNumber } from "./day";
import { floorIndex } from "./search";
import { EPOCH, FIRST_DAY, FIRST_YEAR, LAST_DAY, daysInMonth, hasYear, monthOffsets, yearOffsets } from "./table";

/** A Bikram Sambat date. Months run from 1 (Baisakh) to 12 (Chaitra). */
export type BsDate = { readonly year: number; readonly month: number; readonly day: number };

export class OutOfRangeError extends RangeError {
  constructor(what: string) {
    super(`${what} is outside the supported range, BS 2000–2090 (AD 1943–2034)`);
    this.name = "OutOfRangeError";
  }
}

export function isValidBs({ year, month, day }: BsDate): boolean {
  return hasYear(year) && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month);
}

export function inRange(day: DayNumber): boolean {
  return day >= FIRST_DAY && day <= LAST_DAY;
}

export function bsToDay(date: BsDate): DayNumber {
  if (!isValidBs(date)) throw new OutOfRangeError(bsIso(date));
  const { year, month, day } = date;
  return EPOCH + yearOffsets[year - FIRST_YEAR] + monthOffsets[year][month - 1] + day - 1;
}

export function dayToBs(day: DayNumber): BsDate {
  if (!inRange(day)) throw new OutOfRangeError(`Day ${day}`);
  let offset = day - EPOCH;
  const y = floorIndex(yearOffsets, offset);
  offset -= yearOffsets[y];
  const year = FIRST_YEAR + y;
  const m = floorIndex(monthOffsets[year], offset);
  return { year, month: m + 1, day: offset - monthOffsets[year][m] + 1 };
}

/** Clamps the day to the month's length, for when the year or month changes. */
export function clampBs({ year, month, day }: BsDate): BsDate {
  return { year, month, day: Math.min(day, daysInMonth(year, month)) };
}

const pad = (n: number) => String(n).padStart(2, "0");

export function bsIso({ year, month, day }: BsDate): string {
  return `${year}-${pad(month)}-${pad(day)}`;
}

const NEPALI_DIGITS = "०१२३४५६७८९";

/** Reads "2083-09-16", "2083/9/16" or "२०८३-०९-१६". */
export function parseBs(text: string): BsDate | undefined {
  const latin = text.replace(/[०-९]/g, (c) => String(NEPALI_DIGITS.indexOf(c)));
  const match = /^\s*(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\s*$/.exec(latin);
  if (!match) return undefined;
  const date = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  return isValidBs(date) ? date : undefined;
}
