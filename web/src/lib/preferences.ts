"use client";

import { useSyncExternalStore } from "react";
import type { Script } from "./calendar";

// Which numerals the visitor reads BS dates in, remembered across pages and visits.
const KEY = "mitipatro:numerals";
const listeners = new Set<() => void>();
let chosen: Script | null = null; // this visit's choice, in case storage is blocked

function read(): Script {
  if (chosen) return chosen;
  try {
    return localStorage.getItem(KEY) === "latin" ? "latin" : "devanagari";
  } catch {
    return "devanagari";
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    chosen = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function useScript(): [Script, (script: Script) => void] {
  const script = useSyncExternalStore(subscribe, read, () => "devanagari" as const);
  const setScript = (next: Script) => {
    chosen = next;
    try {
      localStorage.setItem(KEY, next);
    } catch {
      // Storage blocked: the choice lasts for this visit.
    }
    listeners.forEach((listener) => listener());
  };
  return [script, setScript];
}
