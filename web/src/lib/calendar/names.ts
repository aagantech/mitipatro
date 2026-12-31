export type Script = "latin" | "devanagari";

export const BS_MONTHS = {
  latin: [
    "Baisakh",
    "Jestha",
    "Asar",
    "Shrawan",
    "Bhadra",
    "Asoj",
    "Kartik",
    "Mangsir",
    "Poush",
    "Magh",
    "Falgun",
    "Chaitra",
  ],
  devanagari: ["बैशाख", "जेठ", "असार", "साउन", "भदौ", "असोज", "कात्तिक", "मंसिर", "पुस", "माघ", "फागुन", "चैत"],
} as const;

export const WEEKDAYS = {
  latin: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  devanagari: ["आइतबार", "सोमबार", "मंगलबार", "बुधबार", "बिहीबार", "शुक्रबार", "शनिबार"],
} as const;

export const WEEKDAYS_SHORT = {
  latin: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  devanagari: ["आइत", "सोम", "मंगल", "बुध", "बिही", "शुक्र", "शनि"],
} as const;

/** One- or two-letter weekday marks, for tight spaces. */
export const WEEKDAYS_MIN = {
  latin: ["S", "M", "T", "W", "T", "F", "S"],
  devanagari: ["आ", "सो", "मं", "बु", "बि", "शु", "श"],
} as const;

export const AD_MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export function numerals(value: number | string, script: Script): string {
  const text = String(value);
  return script === "latin" ? text : text.replace(/\d/g, (d) => "०१२३४५६७८९"[Number(d)]);
}
