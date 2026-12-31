import type { ReactNode } from "react";

/** A page's title and the one paragraph that says what it is for. */
export function PageIntro({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="pt-10 pb-8 sm:pt-14">
      <h1 className="font-display text-[2.25rem] leading-tight font-semibold sm:text-[2.75rem]">{title}</h1>
      <div className="mt-3 max-w-2xl text-lg text-ink-muted">{children}</div>
    </div>
  );
}
