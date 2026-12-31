"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Mark } from "@/components/mark";
import { ThemeToggle } from "@/components/theme-toggle";
import { TodayButton } from "@/components/today-button";
import { cn } from "@/lib/utils";
import { useLinkWithSelection } from "@/lib/selection";

const SECTIONS = [
  { href: "/", label: "Calendar" },
  { href: "/converter/", label: "Converter" },
  { href: "/panchang/", label: "Panchang" },
  { href: "/api/", label: "API" },
  { href: "/about/", label: "About" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const withSelection = useLinkWithSelection();
  const current = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href.replace(/\/$/, "")));

  return (
    <header className="sticky top-0 z-20 border-b border-rule bg-paper/90 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-[84rem] items-center gap-6 px-4 sm:px-6">
        <Link href={withSelection("/")} className="flex items-center gap-2.5 font-semibold tracking-tight">
          <Mark className="size-7" />
          mitipatro
        </Link>
        <nav aria-label="Pages" className="flex h-full items-stretch gap-5 text-sm max-md:hidden">
          {SECTIONS.map((s) => (
            <Link
              key={s.href}
              href={withSelection(s.href)}
              aria-current={current(s.href) ? "page" : undefined}
              className={cn(
                "flex items-center border-b-2 pt-0.5 transition-colors",
                current(s.href) ? "border-brand text-ink" : "border-transparent text-ink-muted hover:text-ink",
              )}
            >
              {s.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <TodayButton />
          <ThemeToggle />
        </div>
      </div>
      {/* On phones the pages sit in a scrolling row under the bar. */}
      <nav aria-label="Pages" className="flex gap-1 overflow-x-auto px-3 pb-2 text-sm md:hidden">
        {SECTIONS.map((s) => (
          <Link
            key={s.href}
            href={withSelection(s.href)}
            aria-current={current(s.href) ? "page" : undefined}
            className={cn(
              "shrink-0 rounded-md px-3 py-1.5 transition-colors",
              current(s.href) ? "bg-ink text-paper" : "text-ink-muted hover:text-ink",
            )}
          >
            {s.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
