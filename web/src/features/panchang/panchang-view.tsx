"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useSyncExternalStore } from "react";
import {
  type DayNumber,
  FIRST_DAY,
  LAST_DAY,
  dayFromIso,
  dayToBs,
  formatAd,
  formatBs,
  inRange,
  isoFromDay,
  nationalDaysOn,
} from "@/lib/calendar";
import { type Panchang, panchang } from "@/lib/panchang";
import { selectDay } from "@/lib/selection";
import { duration, nepalTime } from "@/lib/time";
import { DayTimeline } from "./day-timeline";
import { LIMBS, periodName, periodsOf } from "./limbs";
import { MUHURTAS } from "./muhurtas";
import { cn } from "@/lib/utils";

// The clock, once a minute, for the "now" line on today's timeline.
function subscribeMinute(onChange: () => void) {
  const timer = setInterval(onChange, 60_000);
  return () => clearInterval(timer);
}
const currentMinute = () => Math.floor(Date.now() / 60_000) * 60_000;

/** The five limbs of the day's panchang and its muhurtas, worked out for Kathmandu. */
export function PanchangView({ day, today }: { day: DayNumber; today: DayNumber }) {
  const p = useMemo(() => panchang(day), [day]);
  const now = useSyncExternalStore(subscribeMinute, currentMinute, () => 0);
  const bs = dayToBs(day);
  const holidays = nationalDaysOn(bs);

  return (
    <div>
      <div className="overflow-hidden rounded-xl border border-rule bg-surface">
        <div aria-hidden className="dhaka" />
        <div className="flex flex-wrap items-end justify-between gap-4 p-5 sm:p-7">
          <div>
            <p lang="ne" className="font-display text-3xl leading-tight font-semibold sm:text-4xl">
              {formatBs(bs, "devanagari")}
            </p>
            <p className="mt-1 text-lg">
              {formatBs(bs)}
              <span className="text-ink-muted">, {formatAd(day, { withWeekday: false })}</span>
            </p>
            {holidays.length > 0 && (
              <p className="mt-3 inline-flex rounded-md bg-holiday px-2.5 py-1 text-sm font-medium text-white">
                {holidays.map((h) => h.name).join(", ")}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <StepButton label="Previous day" disabled={day <= FIRST_DAY} onClick={() => selectDay(day - 1)}>
              <ChevronLeft className="size-5" aria-hidden />
            </StepButton>
            <label className="text-sm">
              <span className="sr-only">Go to an English date</span>
              <input
                type="date"
                value={isoFromDay(day)}
                min={isoFromDay(FIRST_DAY)}
                max={isoFromDay(LAST_DAY)}
                onChange={(e) => {
                  if (!e.target.value) return;
                  const next = dayFromIso(e.target.value);
                  if (inRange(next)) selectDay(next);
                }}
                className="h-9 rounded-lg border border-rule bg-surface px-2.5 tabular-nums"
              />
            </label>
            <StepButton label="Next day" disabled={day >= LAST_DAY} onClick={() => selectDay(day + 1)}>
              <ChevronRight className="size-5" aria-hidden />
            </StepButton>
          </div>
        </div>
      </div>

      <section aria-labelledby="limbs" className="mt-6 rounded-xl border border-rule bg-surface p-5 sm:p-7">
        <h2 id="limbs" className="font-display text-2xl font-semibold">
          Panchang
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          What is in force at sunrise names the day. Each limb ends at the time shown, and the next one follows.
        </p>
        <div role="table" aria-label="Panchang" className="mt-4">
          <div
            role="row"
            className="grid grid-cols-[15rem_1fr_8rem_1fr] gap-4 border-b border-rule-strong py-2 text-sm text-ink-muted max-md:hidden"
          >
            <span role="columnheader">Limb</span>
            <span role="columnheader">At sunrise</span>
            <span role="columnheader">Until</span>
            <span role="columnheader">Then</span>
          </div>
          {LIMBS.map(({ limb, title, about }) => {
            const [current, ...next] = periodsOf(p, limb);
            return (
              <div
                key={limb}
                role="row"
                className="grid grid-cols-[1fr_auto] gap-x-4 gap-y-1 border-b border-rule py-3 md:grid-cols-[15rem_1fr_8rem_1fr]"
              >
                <div role="rowheader" className="col-span-2 md:col-span-1">
                  <span className="block font-medium max-md:text-sm max-md:font-normal max-md:text-ink-muted">
                    {title}
                  </span>
                  <span className="block max-w-[16rem] text-xs text-ink-muted max-md:hidden">{about}</span>
                </div>
                <div role="cell">
                  <span className="block font-medium">{periodName(limb, current.index, "latin")}</span>
                  <span lang="ne" className="block text-sm text-ink-muted">
                    {periodName(limb, current.index, "devanagari")}
                  </span>
                </div>
                <div role="cell" className="text-right tabular-nums md:text-left">
                  <span className="md:sr-only">Until </span>
                  {endsAt(current.endsAt, day)}
                </div>
                <div role="cell" className="col-span-2 text-sm text-ink-muted md:col-span-1">
                  <span className="md:sr-only">Then </span>
                  {next.map((n, i) => (
                    <span key={n.endsAt} className="md:block">
                      {periodName(limb, n.index, "latin")}
                      {i < next.length - 1 && <span className="tabular-nums">, until {endsAt(n.endsAt, day)}; </span>}
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="muhurta" className="mt-6 rounded-xl border border-rule bg-surface p-5 sm:p-7">
        <h2 id="muhurta" className="font-display text-2xl font-semibold">
          Muhurta
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          The daytime is split into eighths and fifteenths from sunrise to sunset, so these move with the seasons.
        </p>
        <div className="mt-6 max-md:hidden">
          <DayTimeline day={day} p={p} now={day === today ? now : null} />
        </div>
        <Muhurtas p={p} />
      </section>
    </div>
  );
}

function Muhurtas({ p }: { p: Panchang }) {
  return (
    <div className="mt-8 grid gap-x-10 gap-y-8 sm:grid-cols-2">
      {(["good", "avoid"] as const).map((tone) => (
        <div key={tone}>
          <h3 className="text-sm text-ink-muted">{tone === "good" ? "Auspicious" : "Best avoided"}</h3>
          <dl className="mt-1">
            {MUHURTAS.filter((m) => m.tone === tone).map((m) => {
              const { start, end } = m.range(p);
              return (
                <div key={m.name} className="grid grid-cols-[1fr_auto] gap-x-4 border-b border-rule py-3">
                  <dt className="font-medium">
                    <span aria-hidden className={cn("mr-2 inline-block size-2 rounded-full", m.colour)} />
                    {m.name}
                  </dt>
                  <dd className="text-right tabular-nums">
                    {nepalTime(start)} to {nepalTime(end)}
                  </dd>
                  <dd className="col-span-2 mt-0.5 text-sm text-ink-muted">
                    {m.note} {duration(end - start)}.
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
      ))}
    </div>
  );
}

/** "7:10 PM", or with the next day's date when it runs past midnight. */
function endsAt(ms: number, day: DayNumber): string {
  const nextDay = ms + (5 * 60 + 45) * 60_000 >= (day + 1) * 86_400_000;
  return nextDay ? `${nepalTime(ms)} next day` : nepalTime(ms);
}

type StepButtonProps = { label: string; disabled: boolean; onClick: () => void; children: React.ReactNode };

function StepButton({ label, disabled, onClick, children }: StepButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-9 items-center justify-center rounded-lg border border-rule text-ink-muted transition-colors hover:bg-primary-soft hover:text-ink disabled:pointer-events-none disabled:opacity-40"
    >
      {children}
    </button>
  );
}
