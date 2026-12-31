"use client";

import { Check, Copy } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { copyText } from "@/lib/clipboard";
import { cn } from "@/lib/utils";

type Props = {
  text: string;
  /** What gets copied, for screen readers and the tooltip: "Copy link". */
  label: string;
  children?: ReactNode;
  className?: string;
};

export function CopyButton({ text, label, children, className }: Props) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 1600);
    return () => clearTimeout(timer);
  }, [copied]);

  const Icon = copied ? Check : Copy;
  return (
    <button
      type="button"
      title={label}
      aria-label={children ? undefined : label}
      onClick={async () => setCopied(await copyText(text))}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md text-ink-muted transition-colors hover:text-ink",
        children ? "px-2 py-1 text-sm" : "size-8 justify-center",
        className,
      )}
    >
      <Icon className={cn("size-4 shrink-0", copied && "text-marigold-ink")} aria-hidden />
      {children}
      <span role="status" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </button>
  );
}
