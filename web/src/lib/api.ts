import { type DayNumber, bsIso, dayToBs, isoFromDay } from "./calendar";

/** Where the static JSON files are published; see src/mitipatro/api.py. */
export const API_BASE = "https://aagantech.github.io/mitipatro/api/v1";

export type Endpoint = {
  id: string;
  title: string;
  description: string;
  /** The path with placeholders, as shown in the docs. */
  pattern: string;
  /** The path for a given date. */
  path: (day: DayNumber) => string;
};

const pad = (n: number) => String(n).padStart(2, "0");

export const ENDPOINTS: readonly Endpoint[] = [
  {
    id: "ad-date",
    title: "Convert an English date",
    description: "The Nepali date, weekday and national days for an AD date.",
    pattern: "/ad/{yyyy-mm-dd}.json",
    path: (day) => `/ad/${isoFromDay(day)}.json`,
  },
  {
    id: "bs-date",
    title: "Convert a Nepali date",
    description: "The English date for a BS date. Dates that don't exist return 404.",
    pattern: "/bs/{yyyy-mm-dd}.json",
    path: (day) => `/bs/${bsIso(dayToBs(day))}.json`,
  },
  {
    id: "bs-month",
    title: "A Nepali month",
    description: "Every day of a BS month with its AD date, ready to draw a calendar.",
    pattern: "/bs/{yyyy}/{mm}.json",
    path: (day) => {
      const { year, month } = dayToBs(day);
      return `/bs/${year}/${pad(month)}.json`;
    },
  },
  {
    id: "ad-month",
    title: "An English month",
    description: "Every day of an AD month with its BS date.",
    pattern: "/ad/{yyyy}/{mm}.json",
    path: (day) => `/ad/${isoFromDay(day).slice(0, 7).replace("-", "/")}.json`,
  },
  {
    id: "bs-year",
    title: "A Nepali year",
    description: "Month lengths, the AD date each month starts and the national days.",
    pattern: "/bs/{yyyy}.json",
    path: (day) => `/bs/${dayToBs(day).year}.json`,
  },
  {
    id: "today",
    title: "Today in Nepal",
    description: "Rebuilt every day just after midnight Nepal time.",
    pattern: "/today.json",
    path: () => "/today.json",
  },
  {
    id: "calendar",
    title: "The whole table",
    description: "Every month length from BS 2000 to 2090, to convert offline.",
    pattern: "/calendar.json",
    path: () => "/calendar.json",
  },
];

export function apiUrl(endpoint: Endpoint, day: DayNumber): string {
  return API_BASE + endpoint.path(day);
}
