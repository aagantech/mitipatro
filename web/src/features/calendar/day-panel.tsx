"use client";

import Link from "next/link";
import { useMemo } from "react";
import { CopyButton } from "@/components/copy-button";
import { periodName } from "@/features/panchang/limbs";
import {
  BS_MONTHS,
  type DayNumber,
  NATIONAL_DAYS,
  bsToDay,
  dayToBs,
  daysInYear,
  formatAd,
  formatBs,
  nationalDaysOn,
  relativeDays,
} from "@/lib/calendar";
import { panchang } from "@/lib/panchang";
import { selectDay, shareUrl, useLinkWithSelection } from "@/lib/selection";
import { nepalTime } from "@/lib/time";
import { cn } from "@/lib/utils";

/** The selected day: its dates, holidays and panchang, then the year's national days. */
export function DayPanel({ day, today }: { day: DayNumber; today: DayNumber }) {
  const bs = dayToBs(day);
  const p = useMemo(() => panchang(day), [day]);
  const withSelection = useLinkWithSelection();
  const holidays = nationalDaysOn(bs);
  const yearHolidays = NATIONAL_DAYS.filter((n) => bs.year >= n.since).map((n) => ({
    ...n,
    at: bsToDay({ year: bs.year, month: n.month, day: n.day }),
  }));
  const tithi = p.tithis[0];

  return (
    <aside aria-labelledby="selected-date">
      <h2 id="selected-date" className="sr-only">
        Selected date
      </h2>
      {/* Beside the calendar on wide screens; below it, the dates and the day's times sit side by side. */}
      <div className="grid gap-x-8 rounded-xl border border-rule bg-surface p-5 md:grid-cols-2 lg:grid-cols-1">
        <div>
          <p className="text-sm text-ink-muted">{relativeDays(day, today)}</p>
          <p lang="ne" className="mt-1 font-display text-[2rem] leading-tight font-semibold">
            {formatBs(bs, "devanagari")}
          </p>
          <p className="mt-1">{formatBs(bs)}</p>
          <p className="text-ink-muted">{formatAd(day)}</p>
          {holidays.length > 0 && (
            <ul className="mt-3 flex flex-wrap gap-1.5">
              {holidays.map((h) => (
                <li key={h.name} className="rounded-md bg-holiday px-2.5 py-1 text-sm font-medium text-white">
                  {h.name}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="max-md:mt-5 max-md:border-t max-md:border-rule max-md:pt-4 lg:mt-5 lg:border-t lg:border-rule lg:pt-4">
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
            <dt className="text-ink-muted">Tithi</dt>
            <dd>
              {periodName("tithi", tithi.index, "latin")}
              <span className="block text-ink-muted">until {nepalTime(tithi.endsAt)}</span>
            </dd>
            <dt className="text-ink-muted">Nakshatra</dt>
            <dd>{periodName("nakshatra", p.nakshatras[0].index, "latin")}</dd>
            <dt className="text-ink-muted">Sunrise</dt>
            <dd className="tabular-nums">{nepalTime(p.sunrise)}</dd>
            <dt className="text-ink-muted">Sunset</dt>
            <dd className="tabular-nums">{nepalTime(p.sunset)}</dd>
            <dt className="text-ink-muted">Rahu Kaal</dt>
            <dd className="tabular-nums">
              {nepalTime(p.rahuKaal.start)} to {nepalTime(p.rahuKaal.end)}
            </dd>
            <dt className="text-ink-muted">Day of the year</dt>
            <dd className="tabular-nums">
              {day - bsToDay({ year: bs.year, month: 1, day: 1 }) + 1} of {daysInYear(bs.year)}
            </dd>
          </dl>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
            <Link
              href={withSelection("/panchang/")}
              className="font-medium underline decoration-rule-strong underline-offset-4 hover:decoration-ink"
            >
              Full panchang and muhurta
            </Link>
            <CopyButton text={shareUrl(day)} label="Copy a link to this date" className="-ml-2">
              Copy link
            </CopyButton>
          </div>
        </div>
      </div>

      <h3 className="mt-8 px-1 font-medium">National days in {bs.year}</h3>
      <ul className="mt-2 px-1">
        {yearHolidays.map((h) => (
          <li key={h.name}>
            <button
              type="button"
              onClick={() => selectDay(h.at)}
              className={cn(
                "grid w-full grid-cols-[4.75rem_1fr_auto] items-baseline gap-3 border-b border-rule py-2 text-left text-sm transition-colors hover:text-brand",
                h.at === day && "font-medium text-brand",
                h.at < today && h.at !== day && "text-ink-muted",
              )}
            >
              <span className="tabular-nums">
                {h.day} {BS_MONTHS.latin[h.month - 1]}
              </span>
              <span>{h.name}</span>
              <span className="text-xs text-ink-muted tabular-nums">{relativeDays(h.at, today)}</span>
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 max-w-prose px-1 text-sm text-ink-muted">
        Festivals set by the moon, such as Dashain and Tihar, move each year and aren&apos;t marked yet. The tithi in
        each day shows where they fall.
      </p>
    </aside>
  );
}
