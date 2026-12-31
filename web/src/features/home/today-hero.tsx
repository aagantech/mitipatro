"use client";

import { periodName } from "@/features/panchang/limbs";
import { type DayNumber, dayToBs, formatAd, formatBs, nationalDaysOn } from "@/lib/calendar";
import type { Panchang } from "@/lib/panchang";
import { nepalTime } from "@/lib/time";
import { SunArc } from "./sun-arc";

/** Today in Nepal: the date in both calendars, the day's panchang and the sun's path. */
export function TodayHero({ today, p, now }: { today: DayNumber; p: Panchang; now: number | null }) {
  const bs = dayToBs(today);
  const holidays = nationalDaysOn(bs);
  const tithi = p.tithis[0];

  return (
    <section aria-labelledby="today" className="overflow-hidden rounded-2xl border border-rule bg-night text-night-ink">
      <div className="grid items-center gap-6 p-5 sm:p-7 md:grid-cols-[minmax(0,1fr)_15rem] lg:grid-cols-[minmax(0,1fr)_19rem]">
        <div>
          <h2 id="today" className="text-sm text-night-ink/70">
            Today in Nepal
          </h2>
          <p
            lang="ne"
            className="mt-1 font-display text-[2rem] leading-tight font-semibold text-night-accent sm:text-[2.75rem]"
          >
            {formatBs(bs, "devanagari")}
          </p>
          <p className="mt-2">{formatBs(bs)}</p>
          <p className="text-night-ink/70">{formatAd(today)}</p>
          {holidays.length > 0 && (
            <ul className="mt-4 flex flex-wrap gap-2">
              {holidays.map((h) => (
                <li key={h.name} className="rounded-md bg-holiday px-3 py-1 text-sm font-medium text-white">
                  {h.name}
                </li>
              ))}
            </ul>
          )}

          <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 border-t border-night-ink/12 pt-4 sm:grid-cols-4">
            <Fact label="Tithi">
              {periodName("tithi", tithi.index, "latin")}
              <span className="block text-sm text-night-ink/65">until {nepalTime(tithi.endsAt)}</span>
            </Fact>
            <Fact label="Nakshatra">{periodName("nakshatra", p.nakshatras[0].index, "latin")}</Fact>
            <Fact label="Rahu Kaal" swatch="bg-holiday">
              {nepalTime(p.rahuKaal.start)}
              <span className="block text-sm text-night-ink/65">to {nepalTime(p.rahuKaal.end)}</span>
            </Fact>
            <Fact label="Abhijit muhurta" swatch="bg-good">
              {nepalTime(p.abhijit.start)}
              <span className="block text-sm text-night-ink/65">to {nepalTime(p.abhijit.end)}</span>
            </Fact>
          </dl>
        </div>
        <div className="flex justify-center max-md:hidden">
          <SunArc p={p} now={now} />
        </div>
      </div>
    </section>
  );
}

function Fact({ label, swatch, children }: { label: string; swatch?: string; children: React.ReactNode }) {
  return (
    <div>
      <dt className="flex items-center gap-2 text-sm text-night-ink/65">
        {swatch && <span aria-hidden className={`size-2.5 rounded-sm ${swatch}`} />}
        {label}
      </dt>
      <dd className="mt-1 font-medium tabular-nums">{children}</dd>
    </div>
  );
}
