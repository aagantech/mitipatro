import { describe, expect, it } from "vitest";
import cases from "../../../../testdata/cases.json";
import {
  FIRST_DAY,
  LAST_DAY,
  OutOfRangeError,
  bsIso,
  bsToDay,
  clampBs,
  dayFromIso,
  dayToBs,
  daysInMonth,
  formatAd,
  formatBs,
  isoFromDay,
  msUntilNextNepalDay,
  nationalDaysOn,
  parseBs,
  relativeDays,
  todayInNepal,
  weekday,
} from ".";

describe("known dates", () => {
  it.each(cases.conversions)("BS $bs is AD $ad ($note)", ({ bs, ad, weekday: wd }) => {
    const day = dayFromIso(ad);
    expect(bsIso(dayToBs(day))).toBe(bs);
    expect(isoFromDay(bsToDay(parseBs(bs)!))).toBe(ad);
    expect(weekday(day)).toBe(wd);
  });
});

describe("conversion", () => {
  it("round-trips every supported day", () => {
    let previous = dayToBs(FIRST_DAY);
    expect(previous).toEqual({ year: 2000, month: 1, day: 1 });
    for (let day = FIRST_DAY + 1; day <= LAST_DAY; day++) {
      const bs = dayToBs(day);
      expect(bsToDay(bs)).toBe(day);
      const next =
        bs.day === previous.day + 1 ||
        (bs.day === 1 && (bs.month === previous.month + 1 || (bs.month === 1 && bs.year === previous.year + 1)));
      if (!next) throw new Error(`${bsIso(bs)} does not follow ${bsIso(previous)}`);
      previous = bs;
    }
    expect(previous).toEqual({ year: 2090, month: 12, day: daysInMonth(2090, 12) });
  });

  it("refuses dates outside the table", () => {
    expect(() => dayToBs(FIRST_DAY - 1)).toThrow(OutOfRangeError);
    expect(() => dayToBs(LAST_DAY + 1)).toThrow(OutOfRangeError);
    expect(() => bsToDay({ year: 2083, month: 8, day: 30 })).toThrow(OutOfRangeError);
  });

  it("clamps the day when the month gets shorter", () => {
    expect(clampBs({ year: 2083, month: 8, day: 32 })).toEqual({ year: 2083, month: 8, day: 29 });
  });
});

describe("parsing", () => {
  it.each(["2083-09-16", "2083/9/16", "2083.09.16", " २०८३-०९-१६ "])("reads %s", (text) => {
    expect(parseBs(text)).toEqual({ year: 2083, month: 9, day: 16 });
  });

  it.each(["2083-08-30", "2083-13-01", "1999-01-01", "16 Poush", ""])("rejects %j", (text) => {
    expect(parseBs(text)).toBeUndefined();
  });
});

describe("formatting", () => {
  const date = { year: 2083, month: 9, day: 16 };

  it("writes BS dates in both scripts", () => {
    expect(formatBs(date)).toBe("Thursday, 16 Poush 2083");
    expect(formatBs(date, "devanagari")).toBe("बिहीबार, १६ पुस २०८३");
  });

  it("writes AD dates without the local time zone moving them", () => {
    expect(formatAd(dayFromIso("2026-12-31"))).toBe("Thursday, 31 December 2026");
    expect(formatAd(dayFromIso("2027-01-01"), { withWeekday: false })).toBe("1 January 2027");
  });

  it("describes distances in days", () => {
    const today = dayFromIso("2026-12-31");
    expect([0, 1, -1, 11, -3].map((d) => relativeDays(today + d, today))).toEqual([
      "Today",
      "Tomorrow",
      "Yesterday",
      "In 11 days",
      "3 days ago",
    ]);
  });
});

describe("Nepal", () => {
  it("rolls over at midnight Nepal time, 18:15 UTC", () => {
    expect(isoFromDay(todayInNepal(Date.parse("2026-12-31T18:14:59Z")))).toBe("2026-12-31");
    expect(isoFromDay(todayInNepal(Date.parse("2026-12-31T18:15:00Z")))).toBe("2027-01-01");
    expect(msUntilNextNepalDay(Date.parse("2026-12-31T18:14:59Z"))).toBe(1000);
  });

  it("observes national days from the year they began", () => {
    expect(nationalDaysOn({ year: 2083, month: 6, day: 3 }).map((n) => n.name)).toEqual(["Constitution Day"]);
    expect(nationalDaysOn({ year: 2071, month: 6, day: 3 })).toEqual([]);
  });
});
