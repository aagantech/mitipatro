import type { Panchang, TimeRange } from "@/lib/panchang";

export type Muhurta = {
  name: string;
  /** For the timeline, where space is tight. */
  short: string;
  note: string;
  tone: "good" | "avoid";
  /** Background for the timeline bar and the dot in the list. */
  colour: string;
  /** Text on the bar. */
  ink: string;
  range: (p: Panchang) => TimeRange;
};

/** The day's muhurtas: the timeline and the list both read from here. */
export const MUHURTAS: readonly Muhurta[] = [
  {
    name: "Brahma muhurta",
    short: "Brahma",
    note: "Before dawn; held best for prayer and study.",
    tone: "good",
    colour: "bg-marigold",
    ink: "text-paper",
    range: (p) => p.brahmaMuhurta,
  },
  {
    name: "Abhijit muhurta",
    short: "Abhijit",
    note: "The eighth of fifteen parts of the day, around noon.",
    tone: "good",
    colour: "bg-primary",
    ink: "text-primary-ink",
    range: (p) => p.abhijit,
  },
  {
    name: "Rahu Kaal",
    short: "Rahu Kaal",
    note: "Avoided for starting anything new.",
    tone: "avoid",
    colour: "bg-holiday",
    ink: "text-paper",
    range: (p) => p.rahuKaal,
  },
  {
    name: "Yamaganda",
    short: "Yamaganda",
    note: "Avoided for travel and new work.",
    tone: "avoid",
    colour: "bg-rule-strong",
    ink: "text-ink",
    range: (p) => p.yamaganda,
  },
  {
    name: "Gulika Kaal",
    short: "Gulika",
    note: "Avoided for new work.",
    tone: "avoid",
    colour: "bg-rule-strong",
    ink: "text-ink",
    range: (p) => p.gulika,
  },
];
