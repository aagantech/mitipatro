"use client";

import { useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

// The visitor's choice; without one, the device's setting decides. The layout's
// inline script applies it to <html> before the first paint.
const KEY = "mitipatro:theme";
const DEVICE = "(prefers-color-scheme: dark)";

function stored(): Theme | null {
  try {
    const value = localStorage.getItem(KEY);
    return value === "light" || value === "dark" ? value : null;
  } catch {
    return null;
  }
}

const current = (): Theme => (document.documentElement.dataset.theme === "dark" ? "dark" : "light");

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
}

const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  const device = window.matchMedia(DEVICE);
  const onDevice = () => {
    if (stored()) return;
    apply(device.matches ? "dark" : "light");
    listener();
  };
  device.addEventListener("change", onDevice);
  return () => {
    listeners.delete(listener);
    device.removeEventListener("change", onDevice);
  };
}

export function useTheme(): [Theme | null, (theme: Theme) => void] {
  const theme = useSyncExternalStore(subscribe, current, () => null);
  const setTheme = (next: Theme) => {
    apply(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Storage blocked: the choice lasts until the page is reloaded.
    }
    listeners.forEach((listener) => listener());
  };
  return [theme, setTheme];
}

/** Runs inline in <head>, before anything is drawn, so the page never flashes the wrong theme. */
export const THEME_SCRIPT = `try{var t=localStorage.getItem("${KEY}");if(t!=="light"&&t!=="dark")t=matchMedia("${DEVICE}").matches?"dark":"light";document.documentElement.dataset.theme=t}catch(e){}`;
