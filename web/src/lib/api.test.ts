import { describe, expect, it } from "vitest";
import { ENDPOINTS, apiUrl } from "./api";
import { dayFromIso } from "./calendar";

describe("API endpoints", () => {
  const day = dayFromIso("2026-12-31"); // 16 Poush 2083

  it("builds the URL of each file for a date", () => {
    expect(Object.fromEntries(ENDPOINTS.map((e) => [e.id, e.path(day)]))).toEqual({
      "ad-date": "/ad/2026-12-31.json",
      "bs-date": "/bs/2083-09-16.json",
      "bs-month": "/bs/2083/09.json",
      "ad-month": "/ad/2026/12.json",
      "bs-year": "/bs/2083.json",
      today: "/today.json",
      calendar: "/calendar.json",
    });
    expect(apiUrl(ENDPOINTS[0], day)).toBe("https://aagantech.github.io/mitipatro/api/v1/ad/2026-12-31.json");
  });

  it("matches each documented pattern", () => {
    for (const e of ENDPOINTS) {
      const pattern = new RegExp(`^${e.pattern.replace(/\{[^}]+\}/g, "[0-9-]+").replace(/\./g, "\\.")}$`);
      expect(e.path(day)).toMatch(pattern);
    }
  });
});
