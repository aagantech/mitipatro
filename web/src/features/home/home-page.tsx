"use client";

import Link from "next/link";
import { useMemo } from "react";
import { CodeBlock } from "@/components/code-block";
import { CalendarPage } from "@/features/calendar/calendar-page";
import { Converter } from "@/features/converter/converter";
import { DayTimeline } from "@/features/panchang/day-timeline";
import { MUHURTAS } from "@/features/panchang/muhurtas";
import { useNow } from "@/hooks/use-now";
import { API_BASE, ENDPOINTS } from "@/lib/api";
import { panchang } from "@/lib/panchang";
import { useDays, useLinkWithSelection } from "@/lib/selection";
import { nepalTime } from "@/lib/time";
import { cn } from "@/lib/utils";
import { ComingUp } from "./coming-up";
import { TodayHero } from "./today-hero";

/** Today first, then the calendar, what's coming, today's muhurtas, and the converter and API. */
export function HomePage() {
  const days = useDays();
  const now = useNow();
  const withSelection = useLinkWithSelection();
  const p = useMemo(() => (days ? panchang(days.today) : null), [days]);
  if (!days || !p) return <div aria-hidden className="h-[60rem] rounded-2xl bg-rule/40" />;

  return (
    <div className="space-y-12 sm:space-y-16">
      <TodayHero today={days.today} p={p} now={now} />

      <section id="calendar" aria-label="Calendar" className="scroll-mt-20">
        <CalendarPage />
      </section>

      <Section
        id="coming-up"
        title="Coming up"
        intro="National days and the moon's days ahead. Pick one to see it in the calendar."
      >
        <ComingUp today={days.today} />
      </Section>

      <Section
        id="muhurta"
        title="Today's muhurta"
        intro="When to start something and when to wait, worked out from today's sunrise and sunset over Kathmandu."
      >
        <div className="rounded-xl border border-rule bg-surface p-5 sm:p-7">
          {/* Too narrow to read on phones, where the list below carries the same times. */}
          <div className="max-sm:hidden">
            <DayTimeline day={days.today} p={p} now={now} />
          </div>
          <ul className="grid gap-x-8 gap-y-3 text-sm sm:mt-6 sm:grid-cols-2 sm:border-t sm:border-rule sm:pt-5 lg:grid-cols-3">
            {MUHURTAS.map((m) => (
              <li key={m.name} className="flex items-baseline justify-between gap-4">
                <span className="flex items-center gap-2">
                  <span aria-hidden className={cn("size-2.5 shrink-0 rounded-sm", m.colour)} />
                  {m.name}
                </span>
                <span className="text-ink-muted tabular-nums">
                  {nepalTime(m.range(p).start)} to {nepalTime(m.range(p).end)}
                </span>
              </li>
            ))}
          </ul>
          <Link
            href={withSelection("/panchang/")}
            className="mt-5 inline-block text-sm font-medium underline decoration-rule-strong underline-offset-4 hover:decoration-ink"
          >
            Full panchang for any day
          </Link>
        </div>
      </Section>

      <>
        <Section
          id="convert"
          title="Convert a date"
          intro="Change any part of either date. The calendar above follows."
        >
          <div className="rounded-xl border border-rule bg-surface p-5 sm:p-7">
            <Converter day={days.day} />
          </div>
        </Section>

        <Section id="api" title="Free JSON API" intro="Every date from BS 2000 to 2090 as static JSON. No key needed.">
          <div className="grid gap-x-10 gap-y-4 rounded-xl border border-rule bg-surface p-5 sm:p-7 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:items-start">
            <div className="min-w-0 [&>div]:mt-0">
              <CodeBlock label="Copy the command">{`$ curl ${API_BASE}/today.json`}</CodeBlock>
            </div>
            <div>
              <ul className="space-y-1.5 font-mono text-[0.8125rem] text-ink-muted">
                {ENDPOINTS.slice(0, 4).map((e) => (
                  <li key={e.id}>{e.pattern}</li>
                ))}
              </ul>
              <Link
                href={withSelection("/api/")}
                className="mt-5 inline-block text-sm font-medium underline decoration-rule-strong underline-offset-4 hover:decoration-ink"
              >
                Try it in the playground
              </Link>
            </div>
          </div>
        </Section>
      </>
    </div>
  );
}

function Section({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={id} className="scroll-mt-20">
      <h2 id={id} className="font-display text-[1.75rem] leading-tight font-semibold">
        {title}
      </h2>
      <p className="mt-1 mb-5 max-w-2xl text-ink-muted">{intro}</p>
      {children}
    </section>
  );
}
