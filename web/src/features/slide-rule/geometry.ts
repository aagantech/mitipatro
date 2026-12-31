import type { DayNumber } from "@/lib/calendar";

/**
 * The scale is drawn around a cursor fixed at its centre. `position` is the
 * (fractional, while dragging) day under the cursor.
 */
export type Frame = { width: number; dayWidth: number; position: number };

/** The x of a day's centre. */
export function xOf(day: DayNumber, { width, dayWidth, position }: Frame): number {
  return width / 2 + (day - position) * dayWidth;
}

/** The day drawn at x. */
export function dayAt(x: number, { width, dayWidth, position }: Frame): DayNumber {
  return Math.round(position + (x - width / 2) / dayWidth);
}

/** The days that are at least partly visible, plus one on each side. */
export function visibleDays({ width, dayWidth, position }: Frame): [DayNumber, DayNumber] {
  const half = width / 2 / dayWidth + 1;
  return [Math.floor(position - half), Math.ceil(position + half)];
}

export type Span = { key: string; first: DayNumber; last: DayNumber };

/** Splits consecutive days into runs that share a key, such as their month. */
export function spans(first: DayNumber, last: DayNumber, keyOf: (day: DayNumber) => string): Span[] {
  const out: Span[] = [];
  for (let day = first; day <= last; day++) {
    const key = keyOf(day);
    const current = out[out.length - 1];
    if (current?.key === key) current.last = day;
    else out.push({ key, first: day, last: day });
  }
  return out;
}
