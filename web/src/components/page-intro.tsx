import type { ReactNode } from "react";

/** A page's title and the one paragraph that says what it is for. */
export function PageIntro({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="pt-10 pb-8 sm:pt-14">
      <h1 className="text-[2rem] leading-tight font-semibold tracking-tight sm:text-[2.5rem]">{title}</h1>
      <div className="mt-3 max-w-2xl text-lg text-ink-muted">{children}</div>
    </div>
  );
}
