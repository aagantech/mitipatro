import { ExternalLink } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const API = "https://aagantech.github.io/mitipatro/api/v1";

const endpoints = [
  { path: "/today.json", what: "Today's date in Nepal. Refreshed every day just after midnight NPT.", example: "/today.json" },
  { path: "/ad/{yyyy-mm-dd}.json", what: "Convert an English date to Nepali.", example: "/ad/2026-12-31.json" },
  { path: "/bs/{yyyy-mm-dd}.json", what: "Convert a Nepali date to English.", example: "/bs/2083-09-16.json" },
  { path: "/bs/{yyyy}/{mm}.json", what: "A Nepali month, day by day, ready to draw as a calendar.", example: "/bs/2083/09.json" },
  { path: "/ad/{yyyy}/{mm}.json", what: "An English month with the Nepali date of each day.", example: "/ad/2026/12.json" },
  { path: "/bs/{yyyy}.json", what: "Month lengths, start dates and national days of a Nepali year.", example: "/bs/2083.json" },
  { path: "/calendar.json", what: "The whole month-length table, to convert offline in your own code.", example: "/calendar.json" },
];

const sample = `{
  "bs": {
    "date": "2083-09-16", "year": 2083, "month": 9, "day": 16,
    "month_name": "Poush", "month_name_ne": "पुस",
    "text": "16 Poush 2083, Thursday",
    "text_ne": "१६ पुस २०८३, बिहीबार",
    "date_ne": "२०८३-०९-१६"
  },
  "ad": {
    "date": "2026-12-31", "year": 2026, "month": 12, "day": 31,
    "text": "Thursday, 31 December 2026"
  },
  "weekday": { "index": 4, "name": "Thursday", "name_ne": "बिहीबार" },
  "national_days": []
}`;

const snippets = {
  js: `const url = "${API}/ad/2026-12-31.json";
const res = await fetch(url);
const { bs } = await res.json();
console.log(bs.text_ne); // १६ पुस २०८३, बिहीबार`,
  curl: `curl ${API}/today.json`,
  python: `pip install git+https://github.com/aagantech/mitipatro

from mitipatro import to_bs, to_ad, BSDate
to_bs("2026-12-31")          # BSDate(year=2083, month=9, day=16)
to_ad("2083-01-01")          # datetime.date(2026, 4, 14)
BSDate.today().format(nepali=True)`,
  cli: `mitipatro                  # today in Nepal
mitipatro ad 2026-12-31    # 16 Poush 2083, Thursday
mitipatro bs 2072-06-03    # 3 Asoj 2072, Sunday (Sun 20 Sep 2015)
mitipatro cal --ne         # this month as a calendar, in Nepali`,
};

function Code({ code }: { code: string }) {
  return (
    <div className="relative">
      <pre className="rounded-2xl bg-[oklch(0.2_0.015_30)] p-4 pr-12 font-mono text-[13px] leading-relaxed whitespace-pre-wrap text-[oklch(0.93_0.01_60)] [overflow-wrap:anywhere]">
        <code>{code}</code>
      </pre>
      <CopyButton text={code} label="Copy code" className="absolute top-2 right-2 text-white/60 hover:bg-white/10 hover:text-white" />
    </div>
  );
}

export function ApiDocs() {
  return (
    <section id="api" aria-labelledby="api-title" className="mt-14 scroll-mt-20">
      <div className="max-w-2xl">
        <p className="text-sm font-semibold text-primary">For developers</p>
        <h2 id="api-title" className="mt-1 text-3xl font-bold tracking-tight">
          A free Nepali calendar API
        </h2>
        <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
          No sign-up, no key and no rate limit. Every date is a plain JSON file served from GitHub&apos;s CDN, with CORS open, so you can
          call it straight from a website, an app or a spreadsheet. Dates run from BS 2000 to 2090 (AD 1943–2034).
        </p>
      </div>

      <div className="mt-6 flex items-center gap-2 rounded-2xl border bg-card p-2 pl-4">
        <span className="text-xs font-semibold text-muted-foreground uppercase">Base URL</span>
        <code className="min-w-0 flex-1 truncate font-mono text-sm">{API}</code>
        <CopyButton text={API} label="Copy base URL" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
          {endpoints.map((e) => (
            <li key={e.path} className="flex items-start gap-3 p-4">
              <span className="mt-0.5 rounded-md bg-emerald-500/12 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                GET
              </span>
              <div className="min-w-0 flex-1">
                <code className="font-mono text-[13px] font-medium break-all">{e.path}</code>
                <p className="mt-0.5 text-sm text-muted-foreground">{e.what}</p>
              </div>
              <a
                href={`${API}${e.example}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open ${e.example}`}
                className="grid size-8 shrink-0 place-items-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <ExternalLink className="size-4" />
              </a>
            </li>
          ))}
        </ul>

        <div className="min-w-0 space-y-4">
          <Tabs defaultValue="js">
            <TabsList>
              <TabsTrigger value="js">JavaScript</TabsTrigger>
              <TabsTrigger value="curl">curl</TabsTrigger>
              <TabsTrigger value="python">Python</TabsTrigger>
              <TabsTrigger value="cli">CLI</TabsTrigger>
            </TabsList>
            {(Object.keys(snippets) as (keyof typeof snippets)[]).map((k) => (
              <TabsContent key={k} value={k} className="mt-2">
                <Code code={snippets[k]} />
              </TabsContent>
            ))}
          </Tabs>
          <div>
            <p className="mb-2 text-sm font-medium">
              Response of <code className="font-mono text-[13px]">/ad/2026-12-31.json</code>
            </p>
            <Code code={sample} />
          </div>
        </div>
      </div>
    </section>
  );
}
