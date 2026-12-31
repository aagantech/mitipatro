"use client";

import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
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
  const todayBs = dayToBs(today);
  const firstDay = bsToDay({ year: bs.year, month: bs.month, day: 1 });
  const length = daysInMonth(bs.year, bs.month);
  const cells: (DayNumber | null)[] = [
    ...Array<null>(weekday(firstDay)).fill(null),
    ...range(firstDay, firstDay + length - 1),
  ];
  const weeks = range(0, Math.ceil(cells.length / 7) - 1).map((w) => cells.slice(w * 7, w * 7 + 7));

  const goTo = (year: number, month: number) => selectDay(bsToDay(clampBs({ year, month, day: bs.day })));
  const step = (by: number) => {
    const month = bs.month + by;
    goTo(bs.year + Math.floor((month - 1) / 12), ((month - 1 + 12) % 12) + 1);
  };

  // Keep keyboard focus on the selected day as the arrow keys move it.
  const grid = useRef<HTMLTableElement>(null);
  const keyboardMove = useRef(false);
  useEffect(() => {
    if (!keyboardMove.current) return;
    keyboardMove.current = false;
    grid.current?.querySelector<HTMLButtonElement>('[aria-pressed="true"]')?.focus();
  }, [day]);

  // On narrow screens the month pills scroll; keep the chosen one in view.
  const months = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const row = months.current;
    const pill = row?.querySelector<HTMLElement>('[aria-checked="true"]');
    if (!row || !pill) return;
    row.scrollTo({ left: pill.offsetLeft - (row.clientWidth - pill.offsetWidth) / 2, behavior: "smooth" });
  }, [bs.month]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    const steps: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    const by = steps[e.key];
    if (by === undefined) return;
    e.preventDefault();
    keyboardMove.current = true;
    selectDay(day + by);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-rule bg-surface">
      <div aria-hidden className="dhaka" />
      <div className="p-3 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3 px-1">
          <div>
            <h2 className="font-display text-[1.75rem] leading-tight font-semibold sm:text-4xl">
              {BS_MONTHS.latin[bs.month - 1]} {bs.year}
              <span lang="ne" className="ml-3 font-medium text-ink-muted">
                {BS_MONTHS.devanagari[bs.month - 1]} {numerals(bs.year, "devanagari")}
              </span>
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              {formatAd(firstDay, { withWeekday: false })} to {formatAd(firstDay + length - 1, { withWeekday: false })},{" "}
              {length} days
            </p>
          </div>
          <div className="flex items-center gap-2">
            <ScriptToggle />
            <div className="flex items-center rounded-lg border border-rule">
              <IconButton
                label="Previous month"
                disabled={bs.year === FIRST_YEAR && bs.month === 1}
                onClick={() => step(-1)}
              >
                <ChevronLeft className="size-5" aria-hidden />
              </IconButton>
              <button
                type="button"
                onClick={() => selectDay(today)}
                className="h-9 border-x border-rule px-3 text-sm font-medium transition-colors hover:bg-primary-soft"
              >
                Today
              </button>
              <IconButton
                label="Next month"
                disabled={bs.year === LAST_YEAR && bs.month === 12}
                onClick={() => step(1)}
              >
                <ChevronRight className="size-5" aria-hidden />
              </IconButton>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-2">
          <div
            ref={months}
            role="radiogroup"
            aria-label="Month"
            className="relative flex min-w-0 flex-1 gap-1 overflow-x-auto pb-1"
          >
            {BS_MONTHS.latin.map((name, i) => {
              const month = i + 1;
              const active = month === bs.month;
              const holdsToday = bs.year === todayBs.year && month === todayBs.month;
              return (
                <button
                  key={name}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => goTo(bs.year, month)}
                  className={cn(
                    "relative shrink-0 rounded-full px-3 py-1.5 text-sm transition-colors",
                    active
                      ? "bg-primary font-medium text-primary-ink"
                      : "text-ink-muted hover:bg-primary-soft hover:text-ink",
                  )}
                >
                  {name.slice(0, 3)}
                  <span className="sr-only">{name.slice(3)}</span>
                  {holdsToday && !active && (
                    <span aria-hidden className="absolute top-1 right-1 size-1.5 rounded-full bg-marigold" />
                  )}
                </button>
              );
            })}
          </div>
          <label className="relative shrink-0">
            <span className="sr-only">Year</span>
            <select
              value={bs.year}
              onChange={(e) => goTo(Number(e.target.value), bs.month)}
              className="h-9 cursor-pointer appearance-none rounded-lg border border-rule bg-surface pr-8 pl-3 text-sm font-medium tabular-nums"
            >
              {range(FIRST_YEAR, LAST_YEAR).map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden
              className="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-ink-muted"
            />
          </label>
        </div>

        <table ref={grid} onKeyDown={onKeyDown} className="mt-3 w-full table-fixed border-separate border-spacing-1">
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
                    "px-1.5 py-2 text-left text-xs font-medium sm:px-2.5 sm:text-sm",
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
                    <td key={i} className="p-0 align-top">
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

        <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 px-1 text-sm text-ink-muted">
          <span className="inline-flex items-center gap-2">
            <span aria-hidden className="size-3 rounded-sm bg-holiday" />
            Public holiday
          </span>
          <span className="inline-flex items-center gap-2">
            <span aria-hidden className="size-3 rounded-sm ring-2 ring-marigold ring-inset" />
            Today
          </span>
          <span className="inline-flex items-center gap-2">
            <MoonGlyph tithi={14} className="text-marigold-ink" /> Purnima
          </span>
          <span className="inline-flex items-center gap-2">
            <MoonGlyph tithi={29} className="text-marigold-ink" /> Aunsi
          </span>
          <span className="inline-flex items-center gap-2">
            <MoonGlyph tithi={10} className="text-marigold-ink" /> Ekadashi
          </span>
        </p>
      </div>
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
  const saturday = weekday(day) === SATURDAY;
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

  // Reading order inside a tile: the BS day and its AD date, then the tithi, then any holiday.
  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={selected}
      tabIndex={selected ? 0 : -1}
      onClick={() => selectDay(day)}
      className={cn(
        "relative flex h-16 w-full flex-col gap-1 rounded-md p-1.5 text-left transition-colors sm:h-[6.75rem] sm:gap-1.5 sm:rounded-lg sm:p-2.5",
        selected
          ? "bg-primary text-primary-ink"
          : holidays.length > 0
            ? "bg-holiday-soft hover:bg-holiday/15"
            : saturday
              ? "bg-weekend hover:bg-primary-soft"
              : "hover:bg-primary-soft",
        today && !selected && "ring-2 ring-marigold ring-inset",
      )}
    >
      {/* Phones stack the AD date under the numeral; wider screens set it beside. */}
      <span className="flex items-start justify-between gap-1 max-sm:flex-col">
        <span
          lang={script === "devanagari" ? "ne" : undefined}
          className={cn(
            "font-display text-xl leading-none font-semibold tabular-nums sm:text-[1.75rem]",
            !selected && (holidays.length > 0 || saturday) && "text-holiday",
          )}
        >
          {numerals(bs.day, script)}
        </span>
        <span
          className={cn(
            "pt-0.5 text-[0.6875rem] leading-none tabular-nums sm:text-xs",
            selected ? "text-primary-ink/75" : "text-ink-muted",
          )}
        >
          <span className="sm:hidden">{ad.getUTCDate()}</span>
          <span className="max-sm:hidden">{adText}</span>
        </span>
      </span>

      <span
        className={cn(
          "flex min-w-0 items-center gap-1.5 text-xs max-sm:absolute max-sm:right-1.5 max-sm:bottom-1.5",
          selected ? "text-primary-ink/80" : moonDay ? "font-medium text-marigold-ink" : "text-ink-muted",
        )}
      >
        {moonDay && <MoonGlyph tithi={tithi} className={selected ? undefined : "text-marigold-ink"} />}
        <span className="truncate max-sm:hidden">{tithiName(tithi, "latin")}</span>
      </span>
      {holidays.length > 0 && (
        <span
          className={cn(
            "line-clamp-2 text-xs leading-tight font-medium max-sm:hidden",
            selected ? "text-primary-ink" : "text-holiday",
          )}
        >
          {holidays.map((h) => h.name).join(", ")}
        </span>
      )}
    </button>
  );
}

/**
 * The moon on the days a month view calls out: full on Purnima, dark on Aunsi,
 * and lit on the growing or the shrinking side on the two Ekadashis.
 */
export function MoonGlyph({ tithi, className }: { tithi: number; className?: string }) {
  const lit = tithi === 14 ? "full" : tithi === 29 ? "none" : tithi < 15 ? "right" : "left";
  return (
    <svg viewBox="0 0 12 12" aria-hidden className={cn("size-3 shrink-0", className)}>
      <circle
        cx="6"
        cy="6"
        r="4.75"
        fill={lit === "full" ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.5"
      />
      {lit === "right" && <path d="M6 1.25a4.75 4.75 0 0 1 0 9.5z" fill="currentColor" />}
      {lit === "left" && <path d="M6 1.25a4.75 4.75 0 0 0 0 9.5z" fill="currentColor" />}
    </svg>
  );
}

type IconButtonProps = { label: string; disabled: boolean; onClick: () => void; children: React.ReactNode };

function IconButton({ label, disabled, onClick, children }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-9 items-center justify-center text-ink-muted transition-colors hover:bg-primary-soft hover:text-ink disabled:pointer-events-none disabled:opacity-40"
    >
      {children}
    </button>
  );
}
