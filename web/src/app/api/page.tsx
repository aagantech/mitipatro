import type { Metadata } from "next";
import { CodeBlock } from "@/components/code-block";
import { PageIntro } from "@/components/page-intro";
import { REPO } from "@/components/site-footer";
import { ApiPlayground } from "@/features/api/api-playground";
import { API_BASE } from "@/lib/api";

export const metadata: Metadata = {
  title: "Free Nepali calendar API",
  description:
    "A free JSON API for Nepali dates: convert BS and AD, get any month or year, and today's date. No key, no limits, open CORS.",
};

export default function Page() {
  return (
    <>
      <PageIntro title="Free Nepali calendar API">
        Every date, month and year is a static JSON file on GitHub Pages. No key, no sign-up and no rate limit, and CORS
        is open, so it works straight from a browser.
      </PageIntro>

      <p className="text-ink-muted">
        Base URL <code className="font-mono text-sm text-ink">{API_BASE}</code>
      </p>
      <div className="mt-4">
        <ApiPlayground />
      </div>

      <div className="mt-20 grid gap-12 lg:grid-cols-2">
        <section aria-labelledby="python">
          <h2 id="python" className="text-2xl font-semibold tracking-tight">
            Python package
          </h2>
          <p className="mt-2 text-ink-muted">
            The same table in a library with no dependencies, for Python 3.10 and later. It works offline.
          </p>
          <CodeBlock label="Copy the install command">{`pip install git+${REPO}`}</CodeBlock>
          <CodeBlock label="Copy the Python example">{`from mitipatro import BSDate, to_ad, to_bs

to_bs("2026-12-31")       # BSDate(year=2083, month=9, day=16)
to_ad("2083-01-01")       # datetime.date(2026, 4, 14)
BSDate.today()            # today in Nepal, on any server
BSDate(2083, 1, 1) + 30   # dates and day counts`}</CodeBlock>
        </section>
        <section aria-labelledby="cli">
          <h2 id="cli" className="text-2xl font-semibold tracking-tight">
            Command line
          </h2>
          <p className="mt-2 text-ink-muted">Installed with the package. Add --ne to any command for Nepali output.</p>
          <CodeBlock label="Copy the commands">{`$ mitipatro
16 Poush 2083, Thursday   (Thu 31 Dec 2026)

$ mitipatro bs 2072-06-03
3 Asoj 2072, Sunday   (Sun 20 Sep 2015)

$ mitipatro cal 2083 9`}</CodeBlock>
        </section>
      </div>

      <section aria-labelledby="limits" className="mt-20 max-w-2xl">
        <h2 id="limits" className="text-2xl font-semibold tracking-tight">
          Good to know
        </h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-ink-muted marker:text-rule-strong">
          <li>Dates run from BS 2000-01-01 to 2090-12-30, which is AD 1943-04-14 to 2034-04-13.</li>
          <li>A date that doesn&apos;t exist, such as Mangsir 30 in 2083, or one outside the range returns 404.</li>
          <li>Responses are cached for 10 minutes. today.json is rebuilt every day just after midnight Nepal time.</li>
          <li>
            The panchang shown on this site is calculated in the browser and isn&apos;t part of the API yet.{" "}
            <a href={`${REPO}/issues`} className="text-ink underline underline-offset-4 hover:text-primary">
              Ask for it
            </a>{" "}
            if you need it.
          </li>
        </ul>
      </section>
    </>
  );
}
