"use client";

import { MOON_DAYS, MoonGlyph } from "@/features/calendar/month-calendar";
import { periodName } from "@/features/panchang/limbs";
import { BS_MONTHS, type DayNumber, dayToBs, formatAd, nationalDaysOn, numerals, relativeDays } from "@/lib/calendar";
import { sunriseTithi } from "@/lib/panchang";
import { selectDay } from "@/lib/selection";
import { cn, prefersReducedMotion, range } from "@/lib/utils";

type Upcoming = { day: DayNumber; name: string; tithi: number | null };

/** National days and the moon's days from today on, soonest first. */
function upcoming(today: DayNumber, count: number): Upcoming[] {
  const found: Upcoming[] = [];
  for (const day of range(today, today + 180)) {
    for (const h of nationalDaysOn(dayToBs(day))) found.push({ day, name: h.name, tithi: null });
    const tithi = sunriseTithi(day);
    if (MOON_DAYS.has(tithi)) found.push({ day, name: periodName("tithi", tithi, "latin"), tithi });
    if (found.length >= count) break;
  }
  return found.slice(0, count);
}

export function ComingUp({ today }: { today: DayNumber }) {
  const show = (day: DayNumber) => {
    selectDay(day);
    document.getElementById("calendar")?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
  };

  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {upcoming(today, 8).map((u) => {
        const bs = dayToBs(u.day);
        const holiday = u.tithi === null;
        const soon = u.day - today <= 7;
        return (
          <li key={`${u.day}-${u.name}`}>
            <button
              type="button"
              onClick={() => show(u.day)}
              className={cn(
                "flex h-full w-full flex-col rounded-xl border bg-surface p-4 text-left transition-colors hover:border-rule-strong",
                holiday ? "border-holiday/30" : "border-rule",
              )}
            >
              <span className="flex items-start justify-between gap-2">
                <span className="flex items-baseline gap-1.5">
                  <span
                    lang="ne"
                    className={cn("font-display text-3xl leading-none font-semibold", holiday && "text-holiday")}
                  >
                    {numerals(bs.day, "devanagari")}
                  </span>
                  <span className="text-sm text-ink-muted">{BS_MONTHS.latin[bs.month - 1]}</span>
                </span>
                {holiday ? (
                  <span aria-hidden className="mt-1 size-3 rounded-sm bg-holiday" />
                ) : (
                  <MoonGlyph tithi={u.tithi ?? 0} className="mt-1 size-4 text-marigold-ink" />
                )}
              </span>
              <span className="mt-3 font-medium">{u.name}</span>
              <span className="mt-auto pt-2 text-sm text-ink-muted">
                <span className={cn(soon && "font-medium text-marigold-ink")}>{relativeDays(u.day, today)}</span>
                <span className="block">{formatAd(u.day, { withWeekday: false })}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}
