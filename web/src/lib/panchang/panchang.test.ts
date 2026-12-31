import { describe, expect, it } from "vitest";
import { dayFromIso } from "../calendar";
import { elongation } from "./astro";
import { panchang, sunriseTithi, tithiName } from ".";

const npt = (ms: number) => new Date(ms + (5 * 60 + 45) * 60_000).toISOString().slice(11, 16);

describe("tithi at sunrise", () => {
  // Festivals fixed to a tithi, on the dates Nepal observed them.
  it.each([
    ["2025-09-22", 0, "Ghatasthapana, Ashwin Shukla Pratipada"],
    ["2025-10-02", 9, "Vijaya Dashami, Ashwin Shukla Dashami"],
    ["2025-10-21", 29, "Laxmi Puja, Kartik Aunsi"],
    ["2025-05-12", 14, "Buddha Jayanti, Baisakh Purnima"],
  ])("%s is tithi %i (%s)", (iso, tithi) => {
    expect(sunriseTithi(dayFromIso(iso))).toBe(tithi);
    expect(panchang(dayFromIso(iso)).tithis[0].index).toBe(tithi);
  });

  it("names tithis by paksha", () => {
    expect([0, 9, 14, 15, 29].map((t) => tithiName(t, "latin"))).toEqual([
      "Pratipada",
      "Dashami",
      "Purnima",
      "Pratipada",
      "Aunsi",
    ]);
  });
});

describe("panchang", () => {
  const day = panchang(dayFromIso("2026-01-03"));

  it("ends Purnima at the full moon (10:03 UTC on 3 January 2026)", () => {
    const purnima = day.tithis.find((t) => t.index === 14)!;
    expect(Math.abs(purnima.endsAt - Date.parse("2026-01-03T10:03:00Z"))).toBeLessThan(3 * 60_000);
    expect(elongation(purnima.endsAt)).toBeCloseTo(180, 2);
  });

  it("finds sunrise and sunset in Kathmandu", () => {
    expect(npt(day.sunrise)).toMatch(/^0[67]:[0-5]\d$/);
    expect(npt(day.sunset)).toMatch(/^17:[0-5]\d$/);
    const june = panchang(dayFromIso("2026-06-21"));
    expect(npt(june.sunrise) < "05:20").toBe(true);
    expect(npt(june.sunset) > "18:50").toBe(true);
  });

  it("covers the whole day with each limb, in order", () => {
    const nextSunrise = panchang(dayFromIso("2026-01-04")).sunrise;
    for (const limb of [day.tithis, day.nakshatras, day.yogas, day.karanas]) {
      expect(limb[0].endsAt).toBeGreaterThan(day.sunrise);
      expect(limb[limb.length - 1].endsAt).toBeGreaterThanOrEqual(nextSunrise);
      for (let i = 1; i < limb.length; i++) expect(limb[i].endsAt).toBeGreaterThan(limb[i - 1].endsAt);
    }
  });

  it("places Rahu Kaal in the eighth of the day set for the weekday", () => {
    // 3 January 2026 is a Saturday: Rahu Kaal is the third eighth.
    const eighth = (day.sunset - day.sunrise) / 8;
    expect(day.rahuKaal.start).toBeCloseTo(day.sunrise + 2 * eighth, -2);
    expect(day.abhijit.start).toBeLessThan((day.sunrise + day.sunset) / 2);
    expect(day.abhijit.end).toBeGreaterThan((day.sunrise + day.sunset) / 2);
    expect(day.brahmaMuhurta.end).toBeLessThan(day.sunrise);
  });
});
