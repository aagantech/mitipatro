"use client";

import { useDays } from "@/lib/selection";
import { DayPanel } from "./day-panel";
import { MonthCalendar } from "./month-calendar";

export function CalendarPage() {
  const days = useDays();
  if (!days) return <div aria-hidden className="h-[46rem] rounded-lg bg-rule/40" />;
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <MonthCalendar day={days.day} today={days.today} />
      <DayPanel day={days.day} today={days.today} />
    </div>
  );
}
