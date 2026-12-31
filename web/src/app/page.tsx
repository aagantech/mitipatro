import { Suspense } from "react";
import { Logo } from "@/components/logo";
import { ApiDocs } from "./api-docs";
import { Patro } from "./patro";

export default function Page() {
  return (
    <>
      <header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-6 px-4 sm:px-6">
          <a href="#" className="flex items-center gap-2 font-semibold">
            <Logo className="size-7" />
            mitipatro
          </a>
          <nav className="ml-auto flex items-center gap-1 text-sm text-muted-foreground">
            <a href="#convert" className="rounded-lg px-2.5 py-1.5 hover:bg-muted hover:text-foreground max-sm:hidden">
              Converter
            </a>
            <a href="#calendar" className="rounded-lg px-2.5 py-1.5 hover:bg-muted hover:text-foreground max-sm:hidden">
              Calendar
            </a>
            <a href="#api" className="rounded-lg px-2.5 py-1.5 font-medium text-foreground hover:bg-muted">
              Free API
            </a>
            <a href="https://github.com/aagantech/mitipatro" className="rounded-lg px-2.5 py-1.5 hover:bg-muted hover:text-foreground">
              GitHub
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <Suspense fallback={<Skeleton />}>
          <Patro />
        </Suspense>
        <ApiDocs />
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-muted-foreground sm:px-6">
          <p>
            Covers BS 2000–2090 (AD 1943–2034). Open source, MIT, by{" "}
            <a href="https://github.com/aagantech" className="underline-offset-4 hover:underline">
              Aagan Tech
            </a>
            .
          </p>
          <p>
            Spotted a wrong date?{" "}
            <a href="https://github.com/aagantech/mitipatro/issues" className="underline-offset-4 hover:underline">
              Tell us
            </a>
          </p>
        </div>
      </footer>
    </>
  );
}

function Skeleton() {
  return (
    <div aria-hidden>
      <div className="h-52 animate-pulse rounded-3xl bg-primary/20" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[5fr_7fr]">
        <div className="h-96 animate-pulse rounded-3xl bg-muted" />
        <div className="h-96 animate-pulse rounded-3xl bg-muted" />
      </div>
    </div>
  );
}
