"use client";

import { use, useMemo, useState } from "react";
import { browser } from "react-dom";
import { cn } from "cn";
import { ArrowLeftRight, CalendarDays, ChevronLeft, ChevronRight, Copy, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { copyText } from "@/lib/clipboard";
import {
  type BS,
  FIRST_YEAR,
  LAST_YEAR,
  LAST_DAY,
  MONTHS,
  MONTHS_NE,
  WEEKDAYS,
  WEEKDAYS_NE,
  bsIso,
  bsToDays,
  daysInMonth,
  daysToBS,
  daysToIso,
  formatAD,
  formatBS,
  isoToDays,
  nationalDays,
  ne,
  nextNationalDay,
  todayInNepal,
  weekdayOf,
} from "@/lib/bs";

export const API = "https://aagantech.github.io/mitipatro/api/v1";
const FIRST_DAY = bsToDays({ year: FIRST_YEAR, month: 1, day: 1 });

async function copy(text: string, what = "Copied") {
  if (await copyText(text)) toast.success(`${what}: ${text}`);
  else toast.error("Couldn't copy. Select the text instead.");
}

/** Today, the converter and the month calendar, sharing one picked date. */
export function Patro() {
  use(browser("Today's date depends on the visitor's clock."));
  const today = useMemo(() => todayInNepal(), []);
  const [picked, setPicked] = useState(today);
  // A day tapped on the calendar is a BS date, so show its AD side.
  const [dir, setDir] = useState<"ad" | "bs">("ad");
  const [view, setView] = useState(() => {
    const t = daysToBS(today);
    return { year: t.year, month: t.month };
  });

  const pick = (n: number, moveCalendar = true) => {
    setPicked(n);
    if (moveCalendar) {
      const d = daysToBS(n);
      setView({ year: d.year, month: d.month });
    }
  };

  return (
    <>
      <Today today={today} onShow={(n) => pick(n)} />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Converter picked={picked} onPick={pick} dir={dir} onDir={setDir} />
        <MonthCalendar
          view={view}
          onView={setView}
          today={today}
          picked={picked}
          onPick={(n) => {
            pick(n, false);
            setDir("bs");
          }}
        />
      </div>
    </>
  );
}

function Today({ today, onShow }: { today: number; onShow: (n: number) => void }) {
  const d = daysToBS(today);
  const next = nextNationalDay(today);
  const days = nationalDays(d);
  return (
    <section
      aria-label="Today's date"
      className="relative overflow-hidden rounded-3xl bg-[oklch(0.52_0.2_22)] px-6 py-7 text-white shadow-lg shadow-[oklch(0.52_0.2_22)]/20 sm:px-9 sm:py-9 dark:bg-[oklch(0.44_0.17_22)] dark:shadow-none"
    >
      <div aria-hidden className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-white/10" />
      <div aria-hidden className="pointer-events-none absolute -bottom-28 right-24 size-56 rounded-full bg-white/5" />
      <p className="text-sm font-medium tracking-wide text-white/80 uppercase">Today in Nepal · आजको मिति</p>
      <div className="mt-2 flex flex-wrap items-end gap-x-5 gap-y-1">
        <h1 className="ne text-5xl leading-none font-bold sm:text-6xl">
          {ne(d.day)} {MONTHS_NE[d.month - 1]} {ne(d.year)}
        </h1>
        <span className="ne pb-1 text-2xl font-medium text-white/90">{WEEKDAYS_NE[weekdayOf(today)]}</span>
      </div>
      <p className="mt-3 text-base text-white/90 sm:text-lg">
        {d.day} {MONTHS[d.month - 1]} {d.year} BS · {formatAD(today)}
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => copy(bsIso(d))}
          className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 font-mono text-sm hover:bg-white/25"
        >
          {bsIso(d)} <Copy className="size-3.5" aria-label="Copy" />
        </button>
        {days.map((n) => (
          <span key={n.name} className="rounded-full bg-white px-3 py-1.5 text-sm font-medium text-[oklch(0.5_0.2_22)]">
            {n.name}
          </span>
        ))}
        {next && next.inDays > 0 && (
          <button type="button" onClick={() => onShow(today + next.inDays)} className="rounded-full px-1 py-1.5 text-sm text-white/85 hover:underline">
            {next.day.name} in {next.inDays} {next.inDays === 1 ? "day" : "days"}
          </button>
        )}
      </div>
    </section>
  );
}

function Converter({
  picked,
  onPick,
  dir,
  onDir: setDir,
}: {
  picked: number;
  onPick: (n: number) => void;
  dir: "ad" | "bs";
  onDir: (d: "ad" | "bs") => void;
}) {
  const bs = daysToBS(picked);
  const setBS = (d: BS) => onPick(bsToDays({ ...d, day: Math.min(d.day, daysInMonth(d.year, d.month)) }));

  const field = "h-11 rounded-xl border border-input bg-background px-3 text-[15px] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/40";
  const label = "mb-1.5 block text-xs font-medium text-muted-foreground";

  return (
    <section id="convert" aria-labelledby="convert-title" className="scroll-mt-20 rounded-3xl border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="convert-title" className="text-lg font-semibold whitespace-nowrap">
          Date converter
        </h2>
        <div role="radiogroup" aria-label="Direction" className="flex rounded-xl bg-muted p-1 text-sm">
          {(["ad", "bs"] as const).map((k) => (
            <button
              key={k}
              type="button"
              role="radio"
              aria-checked={dir === k}
              onClick={() => setDir(k)}
              className={cn("rounded-lg px-3 py-1.5 font-medium whitespace-nowrap transition-colors", dir === k ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground")}
            >
              {k === "ad" ? "AD → BS" : "BS → AD"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5">
        {dir === "ad" ? (
          <label className="block">
            <span className={label}>English date (AD)</span>
            <input
              type="date"
              className={cn(field, "w-full")}
              min={daysToIso(FIRST_DAY)}
              max={daysToIso(LAST_DAY)}
              value={daysToIso(picked)}
              onChange={(e) => {
                if (!e.target.value) return;
                const n = isoToDays(e.target.value);
                if (n >= FIRST_DAY && n <= LAST_DAY) onPick(n);
                else toast.error("Pick a date between 14 April 1943 and 13 April 2034.");
              }}
            />
          </label>
        ) : (
          <fieldset>
            <legend className={label}>Nepali date (BS)</legend>
            <div className="grid grid-cols-[1.1fr_1.6fr_1fr] gap-2">
              <select aria-label="Year" className={field} value={bs.year} onChange={(e) => setBS({ ...bs, year: +e.target.value })}>
                {Array.from({ length: LAST_YEAR - FIRST_YEAR + 1 }, (_, i) => FIRST_YEAR + i).map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
              <select aria-label="Month" className={field} value={bs.month} onChange={(e) => setBS({ ...bs, month: +e.target.value })}>
                {MONTHS.map((m, i) => (
                  <option key={m} value={i + 1}>
                    {i + 1}. {m}
                  </option>
                ))}
              </select>
              <select aria-label="Day" className={field} value={bs.day} onChange={(e) => setBS({ ...bs, day: +e.target.value })}>
                {Array.from({ length: daysInMonth(bs.year, bs.month) }, (_, i) => i + 1).map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
          </fieldset>
        )}
      </div>

      <div className="my-4 flex items-center gap-3 text-muted-foreground">
        <div className="h-px flex-1 bg-border" />
        <button
          type="button"
          onClick={() => setDir(dir === "ad" ? "bs" : "ad")}
          aria-label="Swap direction"
          className="grid size-9 place-items-center rounded-full border bg-background hover:bg-muted hover:text-foreground"
        >
          <ArrowLeftRight className="size-4 rotate-90" />
        </button>
        <div className="h-px flex-1 bg-border" />
      </div>

      <Result picked={picked} dir={dir} />
      <Facts picked={picked} />
    </section>
  );
}

function Result({ picked, dir }: { picked: number; dir: "ad" | "bs" }) {
  const bs = daysToBS(picked);
  const iso = dir === "ad" ? bsIso(bs) : daysToIso(picked);
  const days = nationalDays(bs);
  return (
    <div aria-live="polite" className="rounded-2xl bg-muted/60 p-4">
      <p className="text-xs font-medium text-muted-foreground">{dir === "ad" ? "Nepali date (BS)" : "English date (AD)"}</p>
      {dir === "ad" ? (
        <>
          <p className="ne mt-1 text-3xl leading-tight font-bold">
            {ne(bs.day)} {MONTHS_NE[bs.month - 1]} {ne(bs.year)}
          </p>
          <p className="mt-0.5 text-[15px]">{formatBS(bs)}</p>
        </>
      ) : (
        <>
          <p className="mt-1 text-3xl leading-tight font-bold">{formatAD(picked).replace(/^\w+, /, "")}</p>
          <p className="mt-0.5 text-[15px]">
            {WEEKDAYS[weekdayOf(picked)]} · <span className="ne">{formatBS(bs, true)}</span>
          </p>
        </>
      )}
      {days.length > 0 && <p className="mt-2 text-sm font-medium text-primary">{days.map((n) => n.name).join(", ")}</p>}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button size="sm" variant="outline" className="rounded-lg bg-background" onClick={() => copy(iso)}>
          <Copy /> {iso}
        </Button>
        <Button
          size="sm"
          variant="ghost"
          className="rounded-lg text-muted-foreground"
          render={<a href={`${API}/${dir === "ad" ? "ad" : "bs"}/${dir === "ad" ? daysToIso(picked) : bsIso(bs)}.json`} target="_blank" rel="noopener noreferrer" />}
          nativeButton={false}
        >
          JSON <ExternalLink />
        </Button>
      </div>
    </div>
  );
}

function Facts({ picked }: { picked: number }) {
  const today = todayInNepal();
  const bs = daysToBS(picked);
  const diff = picked - today;
  const dayOfYear = picked - bsToDays({ year: bs.year, month: 1, day: 1 }) + 1;
  const daysInYear = Array.from({ length: 12 }, (_, i) => daysInMonth(bs.year, i + 1)).reduce((a, b) => a + b, 0);
  const rel = diff === 0 ? "Today" : diff > 0 ? `In ${diff.toLocaleString()} ${diff === 1 ? "day" : "days"}` : `${(-diff).toLocaleString()} ${diff === -1 ? "day" : "days"} ago`;
  const items = [
    { label: "From today", value: rel },
    { label: `Day of ${bs.year}`, value: `${dayOfYear} of ${daysInYear}` },
    { label: `${MONTHS[bs.month - 1]} has`, value: `${daysInMonth(bs.year, bs.month)} days` },
  ];
  return (
    <dl className="mt-4 grid grid-cols-3 gap-2">
      {items.map((i) => (
        <div key={i.label} className="rounded-xl border p-2.5">
          <dt className="text-[11px] text-muted-foreground">{i.label}</dt>
          <dd className="mt-0.5 text-sm font-semibold">{i.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function MonthCalendar({
  view,
  onView,
  today,
  picked,
  onPick,
}: {
  view: { year: number; month: number };
  onView: (v: { year: number; month: number }) => void;
  today: number;
  picked: number;
  onPick: (n: number) => void;
}) {
  const [nepali, setNepali] = useState(true);
  const first = bsToDays({ ...view, day: 1 });
  const len = daysInMonth(view.year, view.month);
  const lead = weekdayOf(first);
  const adFirst = new Date(first * 86_400_000);
  const adLast = new Date((first + len - 1) * 86_400_000);
  const sameYear = adFirst.getUTCFullYear() === adLast.getUTCFullYear();
  const adRange = `${adFirst.toLocaleDateString("en-GB", { month: "short", ...(sameYear ? {} : { year: "numeric" }), timeZone: "UTC" })} – ${adLast.toLocaleDateString("en-GB", { month: "short", year: "numeric", timeZone: "UTC" })}`;
  const special = Array.from({ length: len }, (_, i) => ({ day: i + 1, list: nationalDays({ ...view, day: i + 1 }) })).filter((x) => x.list.length);

  const step = (d: number) => {
    let { year, month } = view;
    month += d;
    if (month < 1) [year, month] = [year - 1, 12];
    if (month > 12) [year, month] = [year + 1, 1];
    if (year >= FIRST_YEAR && year <= LAST_YEAR) onView({ year, month });
  };
  const atStart = view.year === FIRST_YEAR && view.month === 1;
  const atEnd = view.year === LAST_YEAR && view.month === 12;
  const t = daysToBS(today);
  const showingToday = t.year === view.year && t.month === view.month;

  return (
    <section id="calendar" aria-labelledby="cal-title" className="scroll-mt-20 rounded-3xl border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 id="cal-title" className="ne text-2xl leading-tight font-bold">
            {nepali ? `${MONTHS_NE[view.month - 1]} ${ne(view.year)}` : `${MONTHS[view.month - 1]} ${view.year}`}
          </h2>
          <p className="text-sm text-muted-foreground">
            {nepali ? `${MONTHS[view.month - 1]} ${view.year} · ` : ""}
            {adRange}
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="sm"
            className="rounded-lg"
            onClick={() => setNepali(!nepali)}
            aria-label={nepali ? "Show numbers in English" : "Show numbers in Nepali"}
          >
            {nepali ? "123" : <span className="ne">१२३</span>}
          </Button>
          {!showingToday && (
            <Button variant="outline" size="sm" className="rounded-lg" onClick={() => onView({ year: t.year, month: t.month })}>
              <CalendarDays /> Today
            </Button>
          )}
          <Button variant="outline" size="icon" className="rounded-lg" onClick={() => step(-1)} disabled={atStart} aria-label="Previous month">
            <ChevronLeft />
          </Button>
          <Button variant="outline" size="icon" className="rounded-lg" onClick={() => step(1)} disabled={atEnd} aria-label="Next month">
            <ChevronRight />
          </Button>
        </div>
      </div>

      <div role="grid" aria-labelledby="cal-title" className="mt-5">
        <div role="row" className="grid grid-cols-7 pb-2 text-center text-xs font-medium text-muted-foreground">
          {(nepali ? ["आइत", "सोम", "मंगल", "बुध", "बिही", "शुक्र", "शनि"] : ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]).map((w, i) => (
            <span key={w} role="columnheader" className={cn(nepali && "ne text-[13px]", i === 6 && "text-primary")}>
              {w}
            </span>
          ))}
        </div>
        <div role="rowgroup" className="grid grid-cols-7 gap-1 sm:gap-1.5">
          {Array.from({ length: lead }, (_, i) => (
            <span key={`pad${i}`} aria-hidden />
          ))}
          {Array.from({ length: len }, (_, i) => {
            const n = first + i;
            const day = i + 1;
            const ad = new Date(n * 86_400_000).getUTCDate();
            const holiday = nationalDays({ ...view, day });
            const sat = weekdayOf(n) === 6;
            const isToday = n === today;
            const isPicked = n === picked;
            return (
              <button
                key={n}
                type="button"
                role="gridcell"
                aria-selected={isPicked}
                aria-current={isToday ? "date" : undefined}
                aria-label={`${formatBS({ ...view, day })} (${formatAD(n).replace(/^\w+, /, "")})${holiday.length ? `, ${holiday.map((h) => h.name).join(", ")}` : ""}`}
                title={holiday.map((h) => h.name).join(", ") || undefined}
                onClick={() => onPick(n)}
                className={cn(
                  "relative flex aspect-square flex-col items-center justify-center rounded-xl border border-transparent transition-colors sm:aspect-[1.15]",
                  isToday ? "bg-primary text-primary-foreground" : "hover:bg-muted",
                  isPicked && !isToday && "border-primary bg-accent",
                  !isToday && (sat || holiday.length) && "text-primary",
                )}
              >
                <span className={cn("text-[17px] leading-none font-semibold sm:text-xl", nepali && "ne")}>{nepali ? ne(day) : day}</span>
                <span className={cn("mt-0.5 text-[10px] leading-none sm:absolute sm:right-1.5 sm:bottom-1 sm:mt-0 sm:text-[11px]", isToday ? "text-primary-foreground/80" : "text-muted-foreground")}>
                  {ad === 1 ? new Date(n * 86_400_000).toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" }) : ad}
                </span>
                {holiday.length > 0 && <span aria-hidden className={cn("absolute top-1 right-1 size-1.5 rounded-full sm:top-1.5 sm:right-auto", isToday ? "bg-primary-foreground" : "bg-primary")} />}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-4 border-t pt-3 text-sm">
        {special.length ? (
          <ul className="space-y-1">
            {special.map((s) => (
              <li key={s.day} className="flex gap-3">
                <span className="ne w-14 shrink-0 font-semibold text-primary">
                  {nepali ? `${ne(s.day)} ${MONTHS_NE[view.month - 1]}` : `${s.day} ${MONTHS[view.month - 1].slice(0, 3)}`}
                </span>
                <span>
                  {s.list.map((l) => (nepali ? `${l.name_ne} · ${l.name}` : l.name)).join(", ")}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground">No fixed national days this month.</p>
        )}
        <p className="mt-2 text-xs text-muted-foreground">Saturdays are in red. Festivals that follow the moon (Dashain, Tihar…) aren&apos;t shown yet.</p>
      </div>
    </section>
  );
}
