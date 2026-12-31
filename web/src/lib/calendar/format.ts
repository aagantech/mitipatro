import { type BsDate, bsToDay } from "./bs-date";
import { type DayNumber, utcDate, weekday } from "./day";
import { AD_MONTHS, BS_MONTHS, type Script, WEEKDAYS, numerals } from "./names";

/** "Thursday, 16 Poush 2083" or "बिहीबार, १६ पुस २०८३". */
export function formatBs(date: BsDate, script: Script = "latin"): string {
  const name = WEEKDAYS[script][weekday(bsToDay(date))];
  return `${name}, ${numerals(date.day, script)} ${BS_MONTHS[script][date.month - 1]} ${numerals(date.year, script)}`;
}

/**
 * "Thursday, 31 December 2026", or "31 December 2026" without the weekday.
 * Written by hand rather than with Intl so the server and every browser agree.
 */
export function formatAd(day: DayNumber, { withWeekday = true } = {}): string {
  const date = utcDate(day);
  const text = `${date.getUTCDate()} ${AD_MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
  return withWeekday ? `${WEEKDAYS.latin[weekday(day)]}, ${text}` : text;
}

/** "Today", "Tomorrow", "In 11 days", "3 days ago". */
export function relativeDays(day: DayNumber, today: DayNumber): string {
  const diff = day - today;
  if (diff === 0) return "Today";
  if (diff === 1) return "Tomorrow";
  if (diff === -1) return "Yesterday";
  const n = Math.abs(diff).toLocaleString("en-GB");
  return diff > 0 ? `In ${n} days` : `${n} days ago`;
}
