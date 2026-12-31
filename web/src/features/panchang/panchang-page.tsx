"use client";

import { useDays } from "@/lib/selection";
import { PanchangView } from "./panchang-view";

export function PanchangPage() {
  const days = useDays();
  if (!days) return <div aria-hidden className="h-[48rem] rounded-lg bg-rule/40" />;
  return <PanchangView day={days.day} today={days.today} />;
}
