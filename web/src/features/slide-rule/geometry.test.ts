import { describe, expect, it } from "vitest";
import { dayAt, spans, visibleDays, xOf } from "./geometry";

const frame = { width: 400, dayWidth: 40, position: 100 };

describe("slide rule geometry", () => {
  it("puts the selected day under the cursor", () => {
    expect(xOf(100, frame)).toBe(200);
    expect(xOf(102, frame)).toBe(280);
    expect(xOf(100, { ...frame, position: 100.5 })).toBe(180);
  });

  it("finds the day under a point", () => {
    expect(dayAt(200, frame)).toBe(100);
    expect(dayAt(219, frame)).toBe(100);
    expect(dayAt(221, frame)).toBe(101);
    expect(dayAt(0, frame)).toBe(95);
  });

  it("covers the whole width", () => {
    expect(visibleDays(frame)).toEqual([94, 106]);
  });

  it("groups days into months", () => {
    const month = (d: number) => (d < 3 ? "a" : d < 5 ? "b" : "c");
    expect(spans(1, 6, month)).toEqual([
      { key: "a", first: 1, last: 2 },
      { key: "b", first: 3, last: 4 },
      { key: "c", first: 5, last: 6 },
    ]);
  });
});
