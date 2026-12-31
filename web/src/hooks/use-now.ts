import { useSyncExternalStore } from "react";

function subscribeMinute(onChange: () => void) {
  const timer = setInterval(onChange, 60_000);
  return () => clearInterval(timer);
}
const currentMinute = () => Math.floor(Date.now() / 60_000) * 60_000;

/** The time, to the minute, updated once a minute. Null while rendering on the server. */
export function useNow(): number | null {
  const now = useSyncExternalStore(subscribeMinute, currentMinute, () => 0);
  return now === 0 ? null : now;
}
