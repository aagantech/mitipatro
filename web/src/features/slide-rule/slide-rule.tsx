"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useElementWidth } from "@/hooks/use-element-width";
import {
  AD_MONTHS,
  BS_MONTHS,
  type DayNumber,
  FIRST_DAY,
  LAST_DAY,
  type Script,
  WEEKDAYS_MIN,
  bsToDay,
  clampBs,
  dayToBs,
  formatAd,
  formatBs,
  nationalDaysOn,
  numerals,
  utcDate,
  weekday,
} from "@/lib/calendar";
import { selectDay } from "@/lib/selection";
import { clamp, cn, prefersReducedMotion } from "@/lib/utils";
import { type Frame, dayAt, spans, visibleDays, xOf } from "./geometry";

// Vertical layout in px: the BS scale on top, the AD scale below, weekdays between.
const HEIGHT = 156;
const BS_NUMERALS = 49;
const MIDDLE = { top: 64, bottom: 92 };
const AD_NUMERALS = 107;
const GUTTER = 40; // the BS/AD plate on the left

const DRAG_THRESHOLD = 4; // px before a press becomes a drag
const WHEEL_STEP = 40; // px of sideways scrolling per day
const MAX_FLING = 60; // days

type Props = { day: DayNumber; today: DayNumber; script: Script };

type Drag = { pointerX: number; startPosition: number; moved: boolean; samples: { t: number; x: number }[] };

/**
 * Two calendars on aligned scales, like a slide rule. Drag either scale, scroll
 * sideways, use the arrow keys or click a day; the day under the cursor is the
 * selected date.
 */
export function SlideRule({ day, today, script }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const width = useElementWidth(ref);
  const dayWidth = width < 640 ? 34 : 40;

  const [position, setPosition] = useState(day);
  const positionRef = useRef(day);
  const dragRef = useRef<Drag | null>(null);
  const frameRequest = useRef(0);

  const moveTo = useCallback((next: number) => {
    positionRef.current = next;
    setPosition(next);
  }, []);

  const glideTo = useCallback(
    (target: DayNumber) => {
      cancelAnimationFrame(frameRequest.current);
      const from = positionRef.current;
      if (from === target) return;
      if (prefersReducedMotion() || Math.abs(target - from) > 45) {
        frameRequest.current = requestAnimationFrame(() => moveTo(target));
        return;
      }
      const start = performance.now();
      const duration = 160 + Math.min(Math.abs(target - from), 20) * 8;
      const step = (now: number) => {
        const t = Math.min(1, (now - start) / duration);
        moveTo(from + (target - from) * (1 - (1 - t) ** 3));
        if (t < 1) frameRequest.current = requestAnimationFrame(step);
      };
      frameRequest.current = requestAnimationFrame(step);
    },
    [moveTo],
  );

  // Follow the selection when it changes elsewhere on the page.
  useEffect(() => {
    if (!dragRef.current) glideTo(day);
  }, [day, glideTo]);

  useEffect(() => () => cancelAnimationFrame(frameRequest.current), []);

  // Sideways wheel and trackpad scrolling. React's wheel listener is passive,
  // so it can't stop the page from scrolling sideways too.
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let pending = 0;
    const onWheel = (e: WheelEvent) => {
      const delta = e.shiftKey ? e.deltaY : e.deltaX;
      if (Math.abs(delta) <= Math.abs(e.shiftKey ? e.deltaX : e.deltaY)) return;
      e.preventDefault();
      pending += delta;
      const days = Math.trunc(pending / WHEEL_STEP);
      if (days === 0) return;
      pending -= days * WHEEL_STEP;
      selectDay(clamp(Math.round(positionRef.current) + days, FIRST_DAY, LAST_DAY));
    };
    element.addEventListener("wheel", onWheel, { passive: false });
    return () => element.removeEventListener("wheel", onWheel);
  }, []);

  const frame: Frame = { width, dayWidth, position };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    cancelAnimationFrame(frameRequest.current);
    dragRef.current = {
      pointerX: e.clientX,
      startPosition: positionRef.current,
      moved: false,
      samples: [{ t: e.timeStamp, x: e.clientX }],
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = e.clientX - drag.pointerX;
    if (!drag.moved && Math.abs(dx) < DRAG_THRESHOLD) return;
    drag.moved = true;
    drag.samples = [...drag.samples.filter((s) => e.timeStamp - s.t < 100), { t: e.timeStamp, x: e.clientX }];
    const next = clamp(drag.startPosition - dx / dayWidth, FIRST_DAY, LAST_DAY);
    moveTo(next);
    selectDay(Math.round(next));
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag) return;
    let target: DayNumber;
    if (drag.moved) {
      // Carry on in the direction of a quick flick.
      const first = drag.samples[0];
      const elapsed = e.timeStamp - first.t;
      const velocity = elapsed > 0 ? (e.clientX - first.x) / elapsed : 0; // px per ms
      const fling = clamp((-velocity * 220) / dayWidth, -MAX_FLING, MAX_FLING);
      target = Math.round(positionRef.current + (e.type === "pointercancel" ? 0 : fling));
    } else {
      const left = e.currentTarget.getBoundingClientRect().left;
      target = dayAt(e.clientX - left, frame);
    }
    target = clamp(target, FIRST_DAY, LAST_DAY);
    selectDay(target);
    glideTo(target);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const bs = dayToBs(day);
    const byMonth = (step: number) => {
      const month = bs.month + step;
      const year = bs.year + Math.floor((month - 1) / 12);
      return bsToDay(clampBs({ year, month: ((month - 1 + 12) % 12) + 1, day: bs.day }));
    };
    const moves: Record<string, () => DayNumber> = {
      ArrowLeft: () => day - 1,
      ArrowDown: () => day - 1,
      ArrowRight: () => day + 1,
      ArrowUp: () => day + 1,
      PageUp: () => byMonth(-1),
      PageDown: () => byMonth(1),
      Home: () => today,
    };
    const move = moves[e.key];
    if (!move) return;
    e.preventDefault();
    try {
      selectDay(clamp(move(), FIRST_DAY, LAST_DAY));
    } catch {
      // A month step past either end of the table: stay put.
    }
  };

  const selected = Math.round(position);
  const [from, to] = width ? visibleDays(frame) : [day, day];
  const first = Math.max(from, FIRST_DAY);
  const last = Math.min(to, LAST_DAY);
  const days = Array.from({ length: Math.max(0, last - first + 1) }, (_, i) => first + i);

  const bsMonthKey = (d: DayNumber) => {
    const { year, month } = dayToBs(d);
    return `${year}-${month}`;
  };
  const adMonthKey = (d: DayNumber) => {
    const date = utcDate(d);
    return `${date.getUTCFullYear()}-${date.getUTCMonth()}`;
  };
  const bsLabel = (d: DayNumber) => {
    const { year, month } = dayToBs(d);
    return `${BS_MONTHS[script][month - 1]} ${numerals(year, script)}`;
  };
  const adLabel = (d: DayNumber) => {
    const date = utcDate(d);
    return `${AD_MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
  };

  return (
    <div className="relative">
      <div
        ref={ref}
        role="slider"
        tabIndex={0}
        aria-label="Date scale"
        aria-valuemin={FIRST_DAY}
        aria-valuemax={LAST_DAY}
        aria-valuenow={day}
        aria-valuetext={`${formatBs(dayToBs(day))}, ${formatAd(day, { withWeekday: false })}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onKeyDown={onKeyDown}
        className="relative cursor-grab touch-pan-y overflow-hidden rounded-lg border border-rule bg-surface outline-offset-4 select-none active:cursor-grabbing"
        style={{ height: HEIGHT }}
      >
        <div
          aria-hidden
          className="absolute inset-0 [mask-image:linear-gradient(to_right,transparent_40px,black_88px,black_calc(100%-48px),transparent)]"
        >
          {days.map((d) => {
            const x = xOf(d, frame);
            const bs = dayToBs(d);
            const ad = utcDate(d).getUTCDate();
            const isSelected = d === selected;
            const isToday = d === today;
            const isSaturday = weekday(d) === 6;
            const isNationalDay = nationalDaysOn(bs).length > 0;
            return (
              <div key={d}>
                {isSaturday && (
                  <div className="absolute inset-y-0 bg-weekend" style={{ left: x - dayWidth / 2, width: dayWidth }} />
                )}
                {bs.day === 1 && (
                  <div
                    className="absolute top-0 w-px bg-rule-strong"
                    style={{ left: x - dayWidth / 2, height: MIDDLE.top }}
                  />
                )}
                {ad === 1 && (
                  <div
                    className="absolute bottom-0 w-px bg-rule-strong"
                    style={{ left: x - dayWidth / 2, height: HEIGHT - MIDDLE.bottom }}
                  />
                )}
                {isNationalDay ? (
                  <div
                    className="absolute top-[24px] size-1.5 -translate-x-1/2 rounded-full bg-holiday"
                    style={{ left: x }}
                  />
                ) : (
                  <div
                    className={cn("absolute top-[22px] w-px bg-rule-strong", bs.day % 5 === 0 ? "h-3" : "h-2")}
                    style={{ left: x }}
                  />
                )}
                <div
                  className={cn("absolute bottom-[22px] w-px bg-rule-strong", ad % 5 === 0 ? "h-3" : "h-2")}
                  style={{ left: x }}
                />
                <Numeral
                  x={x}
                  y={BS_NUMERALS}
                  selected={isSelected}
                  today={isToday}
                  holiday={isSaturday || isNationalDay}
                  large
                >
                  {numerals(bs.day, script)}
                </Numeral>
                <Numeral x={x} y={(MIDDLE.top + MIDDLE.bottom) / 2} faint>
                  {WEEKDAYS_MIN[script][weekday(d)]}
                </Numeral>
                <Numeral x={x} y={AD_NUMERALS} selected={isSelected} today={isToday}>
                  {ad}
                </Numeral>
              </div>
            );
          })}

          <div className="absolute inset-x-0 top-0 bg-primary-soft" style={{ height: MIDDLE.top }} />
          <div className="absolute inset-x-0 border-t border-rule" style={{ top: MIDDLE.top }} />
          <div className="absolute inset-x-0 border-t border-rule" style={{ top: MIDDLE.bottom }} />
        </div>

        {/* Month names stay sharp: they are kept clear of the faded edges instead. */}
        <div aria-hidden className="pointer-events-none absolute inset-0">
          {width > 0 &&
            spans(first, last, bsMonthKey).map((s) => (
              <MonthLabel key={s.key} span={s} frame={frame} top={4} lang={script === "devanagari" ? "ne" : undefined}>
                {bsLabel(s.first)}
              </MonthLabel>
            ))}
          {width > 0 &&
            spans(first, last, adMonthKey).map((s) => (
              <MonthLabel key={s.key} span={s} frame={frame} top={HEIGHT - 20}>
                {adLabel(s.first)}
              </MonthLabel>
            ))}
        </div>

        {/* The cursor: a hairline through both scales and a glass over the selected day. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-primary/70"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 rounded-md border border-primary bg-primary-soft"
          style={{ top: BS_NUMERALS - 17, height: AD_NUMERALS - BS_NUMERALS + 34, width: dayWidth + 6 }}
        />

        {/* Which scale is which, on a plate the days slide under. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 border-r border-rule bg-surface text-xs font-medium text-ink-muted"
          style={{ width: GUTTER }}
        >
          <span className="absolute inset-x-0 -translate-y-1/2 text-center" style={{ top: BS_NUMERALS }}>
            BS
          </span>
          <span className="absolute inset-x-0 -translate-y-1/2 text-center" style={{ top: AD_NUMERALS }}>
            AD
          </span>
        </div>
      </div>
      <p className="mt-2 text-sm text-ink-muted">
        Drag the scale, scroll sideways or use the arrow keys. Page Up and Page Down move a month.
      </p>
    </div>
  );
}

type NumeralProps = {
  x: number;
  y: number;
  selected?: boolean;
  today?: boolean;
  large?: boolean;
  faint?: boolean;
  holiday?: boolean;
  children: React.ReactNode;
};

function Numeral({ x, y, selected, today, large, faint, holiday, children }: NumeralProps) {
  return (
    <span
      className={cn(
        "absolute -translate-x-1/2 -translate-y-1/2 leading-none tabular-nums",
        large ? "text-lg" : faint ? "text-[0.6875rem] text-ink-faint" : "text-[0.9375rem] text-ink-muted",
        holiday && "text-holiday",
        selected && "font-semibold text-primary",
        today && "underline decoration-2 underline-offset-4",
      )}
      style={{ left: x, top: y }}
    >
      {children}
    </span>
  );
}

type MonthLabelProps = {
  span: { first: DayNumber; last: DayNumber };
  frame: Frame;
  top: number;
  lang?: string;
  children: React.ReactNode;
};

/** A month's name, kept inside the part of the month that is on screen. */
function MonthLabel({ span, frame, top, lang, children }: MonthLabelProps) {
  const left = Math.max(xOf(span.first, frame) - frame.dayWidth / 2, GUTTER) + 8;
  const right = Math.min(xOf(span.last, frame) + frame.dayWidth / 2, frame.width - 24) - 8;
  if (right - left < 32) return null;
  return (
    <span
      lang={lang}
      className="absolute truncate text-[0.8125rem] font-medium text-ink"
      style={{ top, left, maxWidth: right - left }}
    >
      {children}
    </span>
  );
}
