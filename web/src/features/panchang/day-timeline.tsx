import type { Panchang } from "@/lib/panchang";
import { minutesIntoDay, nepalTime } from "@/lib/time";
import { cn, range } from "@/lib/utils";
import { MUHURTAS } from "./muhurtas";

/**
 * The day from before dawn to dusk, with the periods to avoid on one lane and
 * the auspicious ones on the other. The times are listed beside it in text,
 * so the drawing itself is hidden from screen readers.
 */
export function DayTimeline({ day, p, now }: { day: number; p: Panchang; now: number | null }) {
  const first = Math.floor(minutesIntoDay(p.brahmaMuhurta.start, day) / 60);
  const last = Math.ceil(minutesIntoDay(p.sunset, day) / 60);
  const x = (ms: number) => ((minutesIntoDay(ms, day) / 60 - first) / (last - first)) * 100;
  const nowX = now !== null && now > p.brahmaMuhurta.start && now < p.sunset ? x(now) : null;

  return (
    <div aria-hidden className="relative select-none">
      <div className="relative ml-24 h-6 text-xs text-ink-muted tabular-nums">
        {range(first, last)
          .filter((h) => h % 2 === 0)
          .map((h) => (
            <span
              key={h}
              className={cn("absolute whitespace-nowrap", h === last ? "-translate-x-full" : "-translate-x-1/2")}
              style={{ left: `${((h - first) / (last - first)) * 100}%` }}
            >
              {h % 12 || 12} {h < 12 ? "AM" : "PM"}
            </span>
          ))}
      </div>

      {(["avoid", "good"] as const).map((tone) => (
        <div key={tone} className="flex items-center">
          <span className="w-24 shrink-0 text-sm text-ink-muted">{tone === "avoid" ? "Avoid" : "Auspicious"}</span>
          <div className="relative h-11 flex-1 border-t border-rule">
            <div
              className="absolute inset-y-1.5 rounded-sm bg-marigold-soft"
              style={{ left: `${x(p.sunrise)}%`, width: `${x(p.sunset) - x(p.sunrise)}%` }}
            />
            {MUHURTAS.filter((m) => m.tone === tone).map((m) => {
              const { start, end } = m.range(p);
              return (
                <div
                  key={m.name}
                  className={cn(
                    "absolute inset-y-1.5 overflow-hidden rounded-sm px-1.5 text-xs leading-8 font-medium text-clip whitespace-nowrap",
                    m.colour,
                    m.ink,
                  )}
                  style={{ left: `${x(start)}%`, width: `${x(end) - x(start)}%` }}
                >
                  {m.short}
                </div>
              );
            })}
          </div>
        </div>
      ))}

      <div className="relative ml-24 h-8 border-t border-rule text-xs text-ink-muted tabular-nums">
        <span className="absolute top-1.5 -translate-x-1/2" style={{ left: `${x(p.sunrise)}%` }}>
          Sunrise {nepalTime(p.sunrise)}
        </span>
        <span className="absolute top-1.5 right-0 translate-x-0">Sunset {nepalTime(p.sunset)}</span>
      </div>

      {nowX !== null && (
        <div className="pointer-events-none absolute top-6 bottom-8 ml-24 w-[calc(100%-6rem)]">
          <div className="absolute inset-y-0 w-0.5 bg-ink" style={{ left: `${nowX}%` }} />
        </div>
      )}
    </div>
  );
}
