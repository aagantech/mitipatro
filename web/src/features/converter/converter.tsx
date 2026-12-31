"use client";

import { ChevronDown } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import {
  AD_MONTHS,
  BS_MONTHS,
  type DayNumber,
  FIRST_DAY,
  FIRST_YEAR,
  LAST_DAY,
  LAST_YEAR,
  bsIso,
  bsToDay,
  clampBs,
  dayFromParts,
  dayToBs,
  daysInGregorianMonth,
  daysInMonth,
  formatBs,
  isoFromDay,
  utcDate,
  weekday,
  WEEKDAYS,
} from "@/lib/calendar";
import { selectDay } from "@/lib/selection";
import { clamp, range } from "@/lib/utils";

const AD_FIRST_YEAR = utcDate(FIRST_DAY).getUTCFullYear();
const AD_LAST_YEAR = utcDate(LAST_DAY).getUTCFullYear();

/** Both dates as editable fields: changing any part of one moves the other. */
export function Converter({ day }: { day: DayNumber }) {
  const bs = dayToBs(day);
  const ad = utcDate(day);
  const adParts = { year: ad.getUTCFullYear(), month: ad.getUTCMonth() + 1, day: ad.getUTCDate() };

  const setBs = (change: Partial<typeof bs>) => selectDay(bsToDay(clampBs({ ...bs, ...change })));
  const setAd = (change: Partial<typeof adParts>) => {
    const next = { ...adParts, ...change };
    const date = Math.min(next.day, daysInGregorianMonth(next.year, next.month));
    selectDay(clamp(dayFromParts(next.year, next.month, date), FIRST_DAY, LAST_DAY));
  };

  return (
    <div className="grid gap-x-10 gap-y-6 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] md:items-start">
      <DateGroup
        title="Bikram Sambat"
        detail={<span lang="ne">{formatBs(bs, "devanagari")}</span>}
        copy={bsIso(bs)}
        copyLabel="Copy the BS date"
      >
        <Part label="BS day" value={bs.day} text={bs.day} onChange={(v) => setBs({ day: v })}>
          {range(1, daysInMonth(bs.year, bs.month)).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </Part>
        <Part
          label="BS month"
          value={bs.month}
          text={BS_MONTHS.latin[bs.month - 1]}
          onChange={(v) => setBs({ month: v })}
        >
          {BS_MONTHS.latin.map((name, i) => (
            <option key={name} value={i + 1}>
              {name}
            </option>
          ))}
        </Part>
        <Part label="BS year" value={bs.year} text={bs.year} onChange={(v) => setBs({ year: v })}>
          {range(FIRST_YEAR, LAST_YEAR).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </Part>
      </DateGroup>

      <span aria-hidden className="hidden pt-9 text-3xl font-light text-ink-faint md:block">
        =
      </span>

      <DateGroup
        title="Gregorian (AD)"
        detail={WEEKDAYS.latin[weekday(day)]}
        copy={isoFromDay(day)}
        copyLabel="Copy the AD date"
      >
        <Part label="AD day" value={adParts.day} text={adParts.day} onChange={(v) => setAd({ day: v })}>
          {range(1, daysInGregorianMonth(adParts.year, adParts.month)).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </Part>
        <Part
          label="AD month"
          value={adParts.month}
          text={AD_MONTHS[adParts.month - 1]}
          onChange={(v) => setAd({ month: v })}
        >
          {AD_MONTHS.map((name, i) => (
            <option key={name} value={i + 1}>
              {name}
            </option>
          ))}
        </Part>
        <Part label="AD year" value={adParts.year} text={adParts.year} onChange={(v) => setAd({ year: v })}>
          {range(AD_FIRST_YEAR, AD_LAST_YEAR).map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </Part>
      </DateGroup>
    </div>
  );
}

type DateGroupProps = {
  title: string;
  detail: React.ReactNode;
  copy: string;
  copyLabel: string;
  children: React.ReactNode;
};

function DateGroup({ title, detail, copy, copyLabel, children }: DateGroupProps) {
  return (
    <fieldset className="min-w-0">
      <legend className="text-sm text-ink-muted">{title}</legend>
      <div className="mt-2 flex flex-wrap items-baseline gap-x-3 gap-y-1">{children}</div>
      <div className="mt-2 flex items-center gap-2 text-ink-muted">
        <span className="truncate">{detail}</span>
        <span className="text-ink-faint">{copy}</span>
        <CopyButton text={copy} label={copyLabel} className="-ml-1" />
      </div>
    </fieldset>
  );
}

type PartProps = {
  label: string;
  value: number;
  /** The text of the chosen option; sizes the field to it rather than to the longest option. */
  text: string | number;
  onChange: (value: number) => void;
  children: React.ReactNode;
};

/** One part of a date, set as large type; a native select underneath for phones and keyboards. */
function Part({ label, value, text, onChange, children }: PartProps) {
  return (
    <label className="group relative inline-flex items-center">
      <span className="sr-only">{label}</span>
      <span
        aria-hidden
        className="invisible border-b-2 py-0.5 pr-6 text-[2rem] leading-tight font-medium tracking-tight whitespace-nowrap tabular-nums sm:text-[2.5rem]"
      >
        {text}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="absolute inset-0 w-full cursor-pointer appearance-none border-b-2 border-dashed border-rule-strong bg-transparent py-0.5 pr-6 text-[2rem] leading-tight font-medium tracking-tight tabular-nums transition-colors outline-none group-hover:border-ink focus-visible:border-solid focus-visible:border-primary sm:text-[2.5rem]"
      >
        {children}
      </select>
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute right-0 size-4 text-ink-faint transition-colors group-hover:text-ink"
      />
    </label>
  );
}
