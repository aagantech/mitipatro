import type { Script } from "@/lib/calendar";
import { NAKSHATRAS, PAKSHAS, type Period, YOGAS, karanaName, tithiName } from "@/lib/panchang";

export type Limb = "tithi" | "nakshatra" | "yoga" | "karana";

/** A period's name, with the paksha in front of a tithi: "Shukla Dashami". */
export function periodName(limb: Limb, index: number, script: Script): string {
  switch (limb) {
    case "tithi": {
      const name = tithiName(index, script);
      if (index === 14 || index === 29) return name;
      const paksha = PAKSHAS[script][index < 15 ? 0 : 1].split(" ")[0];
      return `${paksha} ${name}`;
    }
    case "nakshatra":
      return NAKSHATRAS[script][index];
    case "yoga":
      return YOGAS[script][index];
    case "karana":
      return karanaName(index, script);
  }
}

export const LIMBS: { limb: Limb; title: string; about: string }[] = [
  { limb: "tithi", title: "Tithi", about: "The lunar day: each 12° the moon gains on the sun." },
  { limb: "nakshatra", title: "Nakshatra", about: "Which of the 27 star mansions the moon is in." },
  { limb: "yoga", title: "Yoga", about: "The sun's and moon's longitudes added together, in 27 parts." },
  { limb: "karana", title: "Karana", about: "Half a tithi." },
];

export function periodsOf(p: Record<"tithis" | "nakshatras" | "yogas" | "karanas", Period[]>, limb: Limb): Period[] {
  return p[`${limb}s` as const];
}
