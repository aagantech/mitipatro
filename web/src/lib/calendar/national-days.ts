import data from "../../../../src/mitipatro/national_days.json";
import type { BsDate } from "./bs-date";

export type NationalDay = { month: number; day: number; name: string; name_ne: string; since: number };

/** Days that fall on the same BS date every year, from the year each was first observed. */
export const NATIONAL_DAYS: readonly NationalDay[] = data.days;

export function nationalDaysOn({ year, month, day }: BsDate): NationalDay[] {
  return NATIONAL_DAYS.filter((n) => n.month === month && n.day === day && year >= n.since);
}
