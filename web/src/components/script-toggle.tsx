"use client";

import { useScript } from "@/lib/preferences";
import type { Script } from "@/lib/calendar";
import { cn } from "@/lib/utils";

const OPTIONS: { value: Script; text: string; label: string }[] = [
  { value: "devanagari", text: "१२३", label: "Nepali numerals" },
  { value: "latin", text: "123", label: "English numerals" },
];

/** Nepali or English numerals for BS dates; remembered on this device. */
export function ScriptToggle() {
  const [script, setScript] = useScript();
  return (
    <div role="radiogroup" aria-label="Numerals" className="flex rounded-md border border-rule p-0.5">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={script === o.value}
          aria-label={o.label}
          onClick={() => setScript(o.value)}
          className={cn(
            "rounded px-2.5 py-1 text-sm tabular-nums transition-colors",
            script === o.value ? "bg-ink text-paper" : "text-ink-muted hover:text-ink",
          )}
        >
          {o.text}
        </button>
      ))}
    </div>
  );
}
