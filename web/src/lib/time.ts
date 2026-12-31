const NEPAL_OFFSET_MS = (5 * 60 + 45) * 60_000;

/** A moment as Nepal time, "6:56 AM". Done by hand so it never depends on the visitor's time zone. */
export function nepalTime(ms: number): string {
  const date = new Date(ms + NEPAL_OFFSET_MS);
  const hours = date.getUTCHours();
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");
  return `${hours % 12 || 12}:${minutes} ${hours < 12 ? "AM" : "PM"}`;
}

/** Minutes past Nepal midnight of the given day number. */
export function minutesIntoDay(ms: number, day: number): number {
  return (ms + NEPAL_OFFSET_MS - day * 86_400_000) / 60_000;
}

/** "1 hr 28 min". */
export function duration(ms: number): string {
  const minutes = Math.round(ms / 60_000);
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return [h && `${h} hr`, m && `${m} min`].filter(Boolean).join(" ") || "0 min";
}
