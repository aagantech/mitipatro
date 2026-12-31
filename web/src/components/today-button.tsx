"use client";

import { BS_MONTHS, dayToBs } from "@/lib/calendar";
import { selectDay, useSelectedDay, useToday } from "@/lib/selection";
import { cn } from "@/lib/utils";

/** Today's BS date; selects it when another date is showing. */
export function TodayButton() {
  const today = useToday();
  const selected = useSelectedDay();
  if (today === null) return <span className="h-8 w-40" aria-hidden />;

  const bs = dayToBs(today);
  const showingToday = selected === today;
  return (
    <button
      type="button"
      onClick={() => selectDay(today)}
      className={cn(
        "rounded-md border px-3 py-1.5 text-sm whitespace-nowrap tabular-nums transition-colors",
        showingToday ? "border-rule text-ink-muted" : "border-primary text-primary hover:bg-primary-soft",
      )}
    >
      {showingToday ? "Today is " : "Back to "}
      {bs.day} {BS_MONTHS.latin[bs.month - 1]} {bs.year}
    </button>
  );
}
