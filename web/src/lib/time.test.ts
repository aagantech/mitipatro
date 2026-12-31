import { describe, expect, it } from "vitest";
import { duration, nepalTime } from "./time";

describe("Nepal time", () => {
  it("writes 12-hour times at UTC+5:45", () => {
    expect(nepalTime(Date.parse("2026-12-31T01:11:00Z"))).toBe("6:56 AM");
    expect(nepalTime(Date.parse("2026-12-31T06:15:00Z"))).toBe("12:00 PM");
    expect(nepalTime(Date.parse("2026-12-31T18:15:00Z"))).toBe("12:00 AM");
  });

  it("writes durations", () => {
    expect([88, 60, 5, 0].map((m) => duration(m * 60_000))).toEqual(["1 hr 28 min", "1 hr", "5 min", "0 min"]);
  });
});
