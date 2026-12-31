import data from "../../../../src/mitipatro/calendar.json";
import { type DayNumber, dayFromIso } from "./day";

/**
 * Month lengths of the Bikram Sambat calendar, read from the same file the
 * Python package ships. BS has no formula: each year's months are published
 * ahead of time, so conversion is a lookup in this table.
 */
const years = Object.keys(data.years)
  .map(Number)
  .sort((a, b) => a - b);

export const FIRST_YEAR = years[0];
export const LAST_YEAR = years[years.length - 1];

const monthDays: Record<number, readonly number[]> = data.years;

/** Days from the epoch to the first day of each year (plus one past the last). */
export const yearOffsets: readonly number[] = cumulative(years.map((y) => sum(monthDays[y])));

/** Days from the start of a year to the first day of each of its months. */
export const monthOffsets: Readonly<Record<number, readonly number[]>> = Object.fromEntries(
  years.map((y) => [y, cumulative(monthDays[y])]),
);

/** BS {FIRST_YEAR}-01-01 as a day number. */
export const EPOCH: DayNumber = dayFromIso(data.epoch.ad);
export const FIRST_DAY: DayNumber = EPOCH;
export const LAST_DAY: DayNumber = EPOCH + yearOffsets[yearOffsets.length - 1] - 1;

export function hasYear(year: number): boolean {
  return year in monthDays;
}

export function daysInMonth(year: number, month: number): number {
  return monthDays[year][month - 1];
}

export function daysInYear(year: number): number {
  return sum(monthDays[year]);
}

function sum(xs: readonly number[]): number {
  return xs.reduce((a, b) => a + b, 0);
}

function cumulative(xs: readonly number[]): number[] {
  const out = [0];
  for (const x of xs) out.push(out[out.length - 1] + x);
  return out;
}
