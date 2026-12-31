import { describe, expect, it } from "vitest";
import cases from "../../../testdata/cases.json";
import { adToBS, bsIso, bsToAd, bsToDays, daysToBS, daysToIso, formatBS, isoToDays, LAST_DAY, nationalDays, nextNationalDay, parseBS, todayInNepal, weekdayOf } from "./bs";

describe("conversion", () => {
  // Shared with tests/test_core.py.
  it.each(cases.conversions)("$note: $bs = $ad", (c) => {
    expect(bsIso(adToBS(c.ad))).toBe(c.bs);
    expect(bsToAd(parseBS(c.bs)!)).toBe(c.ad);
    expect(weekdayOf(isoToDays(c.ad))).toBe(c.weekday);
  });

  it("round-trips every supported day", () => {
    for (let n = isoToDays("1943-04-14"); n <= LAST_DAY; n++) expect(bsToDays(daysToBS(n))).toBe(n);
    expect(daysToIso(LAST_DAY)).toBe("2034-04-13");
  });

  it("refuses dates outside the table", () => {
    expect(() => adToBS("1943-04-13")).toThrow();
    expect(() => bsToAd({ year: 2091, month: 1, day: 1 })).toThrow();
  });
});

describe("reading and writing", () => {
  it("accepts Nepali digits and slashes", () => {
    expect(parseBS("२०८३/९/१६")).toEqual({ year: 2083, month: 9, day: 16 });
    expect(parseBS("2083-08-30")).toBeUndefined(); // Mangsir 2083 has 29 days
    expect(parseBS("hello")).toBeUndefined();
  });
  it("formats in both languages", () => {
    const d = { year: 2083, month: 9, day: 16 };
    expect(formatBS(d)).toBe("16 Poush 2083, Thursday");
    expect(formatBS(d, true)).toBe("१६ पुस २०८३, बिहीबार");
  });
  it("knows Nepal's date even when it is still yesterday in UTC", () => {
    expect(daysToIso(todayInNepal(Date.UTC(2026, 11, 30, 18, 30)))).toBe("2026-12-31");
    expect(daysToIso(todayInNepal(Date.UTC(2026, 11, 30, 18, 0)))).toBe("2026-12-30");
  });
});

describe("national days", () => {
  it("only from the year they were first observed", () => {
    expect(nationalDays({ year: 2083, month: 6, day: 3 }).map((n) => n.name)).toEqual(["Constitution Day"]);
    expect(nationalDays({ year: 2072, month: 6, day: 3 })).toEqual([]);
  });
  it("finds the next one", () => {
    const next = nextNationalDay(isoToDays("2026-12-31"))!;
    expect(next.day.name).toBe("Prithvi Jayanti");
    expect(next.inDays).toBe(11);
  });
});
