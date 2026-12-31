"use client";

import { useSyncExternalStore } from "react";
import {
  type DayNumber,
  bsIso,
  bsToDay,
  dayFromIso,
  dayToBs,
  inRange,
  msUntilNextNepalDay,
  parseBs,
  todayInNepal,
} from "./calendar";

/*
 * The selected date is shared by every part of the page and mirrored in the
 * URL (?bs=2083-09-16), so any date can be linked to. It lives in memory and
 * reaches the URL after a short pause: dragging the scale changes it many
 * times a second, and browsers throttle history.replaceState.
 */

type Listener = () => void;

const listeners = new Set<Listener>();
let selected: DayNumber | null | undefined; // undefined until the URL has been read
let urlTimer: ReturnType<typeof setTimeout> | undefined;

function readUrl(): DayNumber | null {
  const params = new URLSearchParams(window.location.search);
  const bs = parseBs(params.get("bs") ?? "");
  if (bs) return bsToDay(bs);
  const ad = params.get("ad") ?? "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(ad) && inRange(dayFromIso(ad))) return dayFromIso(ad);
  return null;
}

function writeUrl() {
  const url = new URL(window.location.href);
  url.searchParams.delete("ad");
  if (selected == null || selected === todayInNepal()) url.searchParams.delete("bs");
  else url.searchParams.set("bs", bsIso(dayToBs(selected)));
  window.history.replaceState(window.history.state, "", url);
}

function onPopState() {
  selected = readUrl();
  listeners.forEach((listener) => listener());
}

function subscribe(listener: Listener) {
  if (listeners.size === 0) window.addEventListener("popstate", onPopState);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("popstate", onPopState);
  };
}

function getSnapshot(): DayNumber | null {
  if (selected === undefined) selected = readUrl();
  return selected;
}

export function selectDay(day: DayNumber) {
  if (!inRange(day) || day === selected) return;
  selected = day;
  listeners.forEach((listener) => listener());
  clearTimeout(urlTimer);
  urlTimer = setTimeout(writeUrl, 300);
}

function subscribeToday(onChange: Listener) {
  let timer: ReturnType<typeof setTimeout>;
  const arm = () => {
    timer = setTimeout(() => {
      onChange();
      arm();
    }, msUntilNextNepalDay() + 1000);
  };
  // Timers sleep in background tabs; check again when the page is shown.
  const onVisible = () => document.visibilityState === "visible" && onChange();
  arm();
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", onVisible);
  };
}

/** Today in Nepal, or null while rendering on the server. */
export function useToday(): DayNumber | null {
  return useSyncExternalStore(
    subscribeToday,
    () => todayInNepal(),
    () => null,
  );
}

/** The selected date (today unless the page chose another), or null on the server. */
export function useSelectedDay(): DayNumber | null {
  const chosen = useSyncExternalStore(subscribe, getSnapshot, () => null);
  const today = useToday();
  return chosen ?? today;
}

/** The selected date and today together, or null until both are known in the browser. */
export function useDays(): { day: DayNumber; today: DayNumber } | null {
  const day = useSelectedDay();
  const today = useToday();
  return day === null || today === null ? null : { day, today };
}

/** Adds the selected date to a path, so moving between pages keeps it. */
export function useLinkWithSelection(): (path: string) => string {
  const chosen = useSyncExternalStore(subscribe, getSnapshot, () => null);
  const today = useToday();
  return (path) => (chosen == null || chosen === today ? path : `${path}?bs=${bsIso(dayToBs(chosen))}`);
}

/** A link to this page with the given date selected. */
export function shareUrl(day: DayNumber): string {
  return `${window.location.origin}${window.location.pathname}?bs=${bsIso(dayToBs(day))}`;
}
