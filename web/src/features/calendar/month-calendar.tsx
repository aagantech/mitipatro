"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useEffect, useRef } from "react";
import { ScriptToggle } from "@/components/script-toggle";
import {
  AD_MONTHS,
  BS_MONTHS,
  type BsDate,
  type DayNumber,
  FIRST_YEAR,
  LAST_YEAR,
  type Script,
  WEEKDAYS,
  WEEKDAYS_SHORT,
  bsToDay,
  clampBs,
  dayToBs,
  daysInMonth,
  formatAd,
  formatBs,
  nationalDaysOn,
  numerals,
  utcDate,
  weekday,
} from "@/lib/calendar";
import { sunriseTithi, tithiName } from "@/lib/panchang";
import { useScript } from "@/lib/preferences";
import { selectDay } from "@/lib/selection";
import { cn, range } from "@/lib/utils";

const SATURDAY = 6;

// Tithis worth noticing in a month view: Ekadashi in both halves, Purnima and Aunsi.
const MOON_DAYS = new Set([10, 14, 25, 29]);

/** A BS month, a week to a row, with holidays, tithis and the AD date of every day. */
export function MonthCalendar({ day, today }: { day: DayNumber; today: DayNumber }) {
  const [script] = useScript();
  const bs = dayToBs(day);
  const firstDay = bsToDay({ year: bs.year, month: bs.month, day: 1 });
  const length = daysInMonth(bs.year, bs.month);
  const cells: (DayNumber | null)[] = [
    ...Array<null>(weekday(firstDay)).fill(null),
    ...range(firstDay, firstDay + length - 1),
  ];
  const weeks = range(0, Math.ceil(cells.length / 7) - 1).map((w) => cells.slice(w * 7, w * 7 + 7));

  const goToMonth = (step: number) => {
    const month = bs.month + step;
    const year = bs.year + Math.floor((month - 1) / 12);
    selectDay(bsToDay(clampBs({ year, month: ((month - 1 + 12) % 12) + 1, day: bs.day })));
  };

  // Keep keyboard focus on the selected day as the arrow keys move it.
  const grid = useRef<HTMLTableElement>(null);
  const keyboardMove = useRef(false);
  useEffect(() => {
    if (!keyboardMove.current) return;
    keyboardMove.current = false;
    grid.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus();
  }, [day]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    const step = steps[e.key];
    if (step === undefined) return;
    e.preventDefault();
    keyboardMove.current = true;
    selectDay(day + step);
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            {BS_MONTHS.latin[bs.month - 1]} {bs.year}
            <span lang="ne" className="ml-3 font-normal text-ink-muted">
              {BS_MONTHS.devanagari[bs.month - 1]} {numerals(bs.year, "devanagari")}
            </span>
          </h2>
          <p className="mt-1 text-ink-muted">
            {formatAd(firstDay, { withWeekday: false })} to {formatAd(firstDay + length - 1, { withWeekday: false })},{" "}
            {length} days
          </p>
        </div>
        <div className="flex items-center gap-3">
          <ScriptToggle />
          <div className="flex">
            <MonthButton
              label="Previous month"
              disabled={bs.year === FIRST_YEAR && bs.month === 1}
              onClick={() => goToMonth(-1)}
            >
              <ChevronLeft className="size-5" aria-hidden />
            </MonthButton>
            <MonthButton
              label="Next month"
              disabled={bs.year === LAST_YEAR && bs.month === 12}
              onClick={() => goToMonth(1)}
            >
              <ChevronRight className="size-5" aria-hidden />
            </MonthButton>
          </div>
        </div>
      </div>

      <table ref={grid} onKeyDown={onKeyDown} className="mt-5 w-full table-fixed border-collapse">
        <caption className="sr-only">
          The days of {BS_MONTHS.latin[bs.month - 1]} {bs.year}. Saturdays and national days are holidays.
        </caption>
        <thead>
          <tr>
            {WEEKDAYS.latin.map((name, i) => (
              <th
                key={name}
                scope="col"
                abbr={name}
                className={cn(
                  "border-b border-rule-strong px-1.5 pb-2 text-left text-sm font-normal sm:px-2.5",
                  i === SATURDAY ? "text-holiday" : "text-ink-muted",
                )}
              >
                <span lang={script === "devanagari" ? "ne" : undefined}>{WEEKDAYS_SHORT[script][i]}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {weeks.map((week, w) => (
            <tr key={w}>
              {range(0, 6).map((i) => {
                const cell = week[i] ?? null;
                return (
                  <td key={i} className="border-b border-rule p-0 align-top">
                    {cell !== null && (
                      <DayCell
                        day={cell}
                        bs={dayToBs(cell)}
                        tithi={sunriseTithi(cell)}
                        selected={cell === day}
                        today={cell === today}
                        script={script}
                      />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-muted">
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="size-3 rounded-sm bg-holiday" />
          Public holiday
        </span>
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="text-brass">
            ●
          </span>
          Purnima, Aunsi and Ekadashi
        </span>
        <span className="inline-flex items-center gap-2">
          <span aria-hidden className="tabular-nums underline decoration-2 underline-offset-4">
            {numerals(dayToBs(today).day, script)}
          </span>
          Today
        </span>
      </p>
    </div>
  );
}

type DayCellProps = {
  day: DayNumber;
  bs: BsDate;
  tithi: number;
  selected: boolean;
  today: boolean;
  script: Script;
};

function DayCell({ day, bs, tithi, selected, today, script }: DayCellProps) {
  const ad = utcDate(day);
  const holidays = nationalDaysOn(bs);
  const isHoliday = holidays.length > 0 || weekday(day) === SATURDAY;
  const moonDay = MOON_DAYS.has(tithi);
  const adText =
    ad.getUTCDate() === 1 || bs.day === 1
      ? `${ad.getUTCDate()} ${AD_MONTHS[ad.getUTCMonth()].slice(0, 3)}`
      : ad.getUTCDate();
  const label = [
    formatBs(bs),
    formatAd(day, { withWeekday: false }),
    tithiName(tithi, "latin"),
    today && "today",
    ...holidays.map((h) => h.name),
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={selected}
      tabIndex={selected ? 0 : -1}
      onClick={() => selectDay(day)}
      className={cn(
        "relative flex h-[4.25rem] w-full flex-col px-1.5 py-1.5 text-left outline-offset-[-2px] transition-colors sm:h-28 sm:px-2.5 sm:py-2",
        selected
          ? "bg-cobalt text-cobalt-ink"
          : holidays.length > 0
            ? "bg-holiday-soft hover:bg-cobalt-soft"
            : "hover:bg-cobalt-soft",
      )}
    >
      <span className="flex items-start justify-between gap-1">
        <span
          lang={script === "devanagari" ? "ne" : undefined}
          className={cn(
            "text-lg leading-none font-medium tabular-nums sm:text-2xl",
            isHoliday && !selected && "text-holiday",
            today && "underline decoration-2 underline-offset-4",
          )}
        >
          {numerals(bs.day, script)}
        </span>
        {moonDay && (
          <span aria-hidden className={cn("text-[0.625rem] leading-none", selected ? "text-cobalt-ink" : "text-brass")}>
            ●
          </span>
        )}
      </span>

      <span
        className={cn(
          "mt-1.5 truncate text-xs max-sm:hidden",
          selected ? "text-cobalt-ink/80" : moonDay ? "text-brass" : "text-ink-muted",
        )}
      >
        {tithiName(tithi, "latin")}
      </span>
      {holidays.length > 0 && (
        <span
          className={cn(
            "mt-0.5 line-clamp-2 text-xs leading-snug font-medium max-sm:hidden",
            selected ? "text-cobalt-ink" : "text-holiday",
          )}
        >
          {holidays.map((h) => h.name).join(", ")}
        </span>
      )}

      <span className={cn("mt-auto self-end text-xs tabular-nums", selected ? "text-cobalt-ink/80" : "text-ink-muted")}>
        {adText}
      </span>
    </button>
  );
}

type MonthButtonProps = { label: string; disabled: boolean; onClick: () => void; children: React.ReactNode };

function MonthButton({ label, disabled, onClick, children }: MonthButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-9 items-center justify-center rounded-md text-ink-muted transition-colors hover:bg-cobalt-soft hover:text-ink disabled:pointer-events-none disabled:opacity-40"
    >
      {children}
    </button>
  );
}
