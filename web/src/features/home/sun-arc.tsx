import type { Panchang, TimeRange } from "@/lib/panchang";
import { duration, nepalTime } from "@/lib/time";

const CX = 200;
const CY = 182;
const R = 160;

/** A point on the arc, `f` of the way from sunrise (0) to sunset (1). */
function point(f: number) {
  const angle = Math.PI * (1 - f);
  return { x: CX + R * Math.cos(angle), y: CY - R * Math.sin(angle) };
}

function arc(from: number, to: number) {
  const a = point(from);
  const b = point(to);
  return `M${a.x.toFixed(1)} ${a.y.toFixed(1)}A${R} ${R} 0 0 1 ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
}

/**
 * The sun's path from sunrise to sunset, with Rahu Kaal and Abhijit muhurta
 * laid on it and the sun where it is now. The times are given in text beside
 * it, so the drawing is hidden from screen readers.
 */
export function SunArc({ p, now }: { p: Panchang; now: number | null }) {
  const span = p.sunset - p.sunrise;
  const at = (ms: number) => Math.min(1, Math.max(0, (ms - p.sunrise) / span));
  const range = (r: TimeRange) => arc(at(r.start), at(r.end));
  const f = now === null ? null : (now - p.sunrise) / span;
  const up = f !== null && f >= 0 && f <= 1;
  const sun = up ? point(f) : null;

  let caption = "";
  if (now !== null) {
    if (now < p.sunrise) caption = `Sunrise in ${duration(p.sunrise - now)}`;
    else if (now > p.sunset) caption = "The sun has set";
    else caption = `${duration(p.sunset - now)} of daylight left`;
  }

  return (
    <svg viewBox="0 0 400 230" aria-hidden className="w-full">
      <line x1="16" x2="384" y1={CY} y2={CY} stroke="currentColor" strokeOpacity="0.25" />
      <path
        d={arc(0, 1)}
        fill="none"
        stroke="currentColor"
        strokeOpacity="0.22"
        strokeWidth="2"
        strokeDasharray="2 6"
        strokeLinecap="round"
      />
      {up && <path d={arc(0, f)} fill="none" stroke="var(--marigold)" strokeWidth="3" strokeLinecap="round" />}
      <path d={range(p.rahuKaal)} fill="none" stroke="var(--holiday)" strokeWidth="9" strokeLinecap="butt" />
      <path d={range(p.abhijit)} fill="none" stroke="var(--good)" strokeWidth="9" strokeLinecap="butt" />
      {sun && (
        <g>
          <circle cx={sun.x} cy={sun.y} r="10" fill="var(--marigold)" />
        </g>
      )}
      {now !== null && (
        <>
          <text x={CX} y={CY - 52} textAnchor="middle" className="fill-current font-display text-[38px] font-semibold">
            {nepalTime(now)}
          </text>
          <text x={CX} y={CY - 24} textAnchor="middle" className="fill-current text-[14px] opacity-75">
            {caption}
          </text>
        </>
      )}
      <text x="40" y={CY + 26} textAnchor="middle" className="fill-current text-[13px] opacity-75">
        {nepalTime(p.sunrise)}
      </text>
      <text x="360" y={CY + 26} textAnchor="middle" className="fill-current text-[13px] opacity-75">
        {nepalTime(p.sunset)}
      </text>
    </svg>
  );
}
