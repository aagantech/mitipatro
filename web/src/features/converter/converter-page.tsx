"use client";

import Link from "next/link";
import { useMemo } from "react";
import { SlideRule } from "@/features/slide-rule/slide-rule";
import { periodName } from "@/features/panchang/limbs";
import { ENDPOINTS } from "@/lib/api";
import { BS_MONTHS, NATIONAL_DAYS, bsToDay, dayToBs, daysInMonth, relativeDays } from "@/lib/calendar";
import { panchang } from "@/lib/panchang";
import { useScript } from "@/lib/preferences";
import { useDays, useLinkWithSelection } from "@/lib/selection";
import { nepalTime } from "@/lib/time";
import { Converter } from "./converter";

/** The converter, the scale under it, and where to go next for the same date. */
export function ConverterPage() {
  const days = useDays();
  const [script] = useScript();
  if (!days) return <Placeholder />;
  const { day, today } = days;
  return (
    <>
      <div className="overflow-hidden rounded-xl border border-rule bg-surface">
        <div aria-hidden className="dhaka" />
        <div className="p-5 sm:p-7">
          <Converter day={day} />
        </div>
      </div>
      <div className="mt-8">
        <SlideRule day={day} today={today} script={script} />
      </div>
      <MoreAboutThisDate day={day} today={today} />
    </>
  );
}

function MoreAboutThisDate({ day, today }: { day: number; today: number }) {
  const withSelection = useLinkWithSelection();
  const p = useMemo(() => panchang(day), [day]);
  const bs = dayToBs(day);
  const next = NATIONAL_DAYS.map((n) => {
    const year = n.month > bs.month || (n.month === bs.month && n.day >= bs.day) ? bs.year : bs.year + 1;
    return { ...n, at: year >= n.since ? bsToDay({ year, month: n.month, day: n.day }) : Infinity };
  }).sort((a, b) => a.at - b.at)[0];

  const rows = [
    {
      href: "/",
      title: "Calendar",
      text: `${BS_MONTHS.latin[bs.month - 1]} ${bs.year} has ${daysInMonth(bs.year, bs.month)} days. Next national day: ${next.name}, ${relativeDays(next.at, today).toLowerCase()}.`,
    },
    {
      href: "/panchang/",
      title: "Panchang",
      text: `${periodName("tithi", p.tithis[0].index, "latin")} until ${nepalTime(p.tithis[0].endsAt)}. Rahu Kaal ${nepalTime(p.rahuKaal.start)} to ${nepalTime(p.rahuKaal.end)}.`,
    },
    {
      href: "/api/",
      title: "API",
      text: `This date as JSON: ${ENDPOINTS[1].path(day)}`,
    },
  ];

  return (
    <nav aria-label="More about this date" className="mt-14 border-t border-rule">
      {rows.map((r) => (
        <Link
          key={r.href}
          href={withSelection(r.href)}
          className="group grid gap-x-8 gap-y-1 border-b border-rule py-4 sm:grid-cols-[10rem_1fr]"
        >
          <span className="font-medium group-hover:text-brand">{r.title}</span>
          <span className="text-ink-muted group-hover:text-ink">{r.text}</span>
        </Link>
      ))}
    </nav>
  );
}

function Placeholder() {
  return (
    <div aria-hidden>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="h-[7.5rem] rounded-lg bg-rule/40" />
        <div className="h-[7.5rem] rounded-lg bg-rule/40" />
      </div>
      <div className="mt-8 h-[156px] rounded-lg border border-rule bg-surface" />
    </div>
  );
}
