"use client";

import { Tabs } from "@base-ui/react/tabs";
import { LoaderCircle } from "lucide-react";
import { useState } from "react";
import { CopyButton } from "@/components/copy-button";
import { ENDPOINTS, type Endpoint, apiUrl } from "@/lib/api";
import { useSelectedDay } from "@/lib/selection";
import { cn } from "@/lib/utils";
import { JsonView } from "./json-view";

type Response =
  | { state: "idle" }
  | { state: "loading"; url: string }
  | { state: "done"; url: string; status: number; ms: number; body: string }
  | { state: "failed"; url: string; message: string };

/** Pick a request, see its URL for the selected date, and send it to the live API. */
export function ApiPlayground() {
  const day = useSelectedDay();
  const [endpoint, setEndpoint] = useState<Endpoint>(ENDPOINTS[0]);
  const [response, setResponse] = useState<Response>({ state: "idle" });

  if (day === null) return <div className="h-[34rem] rounded-lg border border-rule" aria-hidden />;
  const url = apiUrl(endpoint, day);

  const send = async () => {
    setResponse({ state: "loading", url });
    const started = performance.now();
    try {
      const res = await fetch(url, { cache: "no-store" });
      const body = await res.text();
      setResponse({ state: "done", url, status: res.status, ms: Math.round(performance.now() - started), body });
    } catch {
      setResponse({ state: "failed", url, message: "The request didn't reach the server. Check your connection." });
    }
  };

  return (
    <div className="grid overflow-hidden rounded-lg border border-rule bg-surface lg:grid-cols-[18rem_minmax(0,1fr)]">
      <div role="radiogroup" aria-label="Request" className="border-rule max-lg:border-b lg:border-r">
        {ENDPOINTS.map((e) => (
          <button
            key={e.id}
            type="button"
            role="radio"
            aria-checked={e.id === endpoint.id}
            onClick={() => {
              setEndpoint(e);
              setResponse({ state: "idle" });
            }}
            className={cn(
              "block w-full border-l-2 px-4 py-3 text-left outline-offset-[-2px] transition-colors",
              e.id === endpoint.id ? "border-primary bg-primary-soft" : "border-transparent hover:bg-primary-soft",
            )}
          >
            <span className="block text-sm font-medium">{e.title}</span>
            <span className="mt-0.5 block font-mono text-xs text-ink-muted">{e.pattern}</span>
          </button>
        ))}
      </div>

      <div className="min-w-0 p-4 sm:p-6">
        <p className="text-sm text-ink-muted">{endpoint.description}</p>

        <div className="mt-3 flex items-center gap-2 rounded-md border border-rule bg-paper py-1 pr-1 pl-3">
          <span className="font-mono text-xs font-medium text-ink-muted">GET</span>
          <code className="min-w-0 flex-1 truncate font-mono text-sm">{url}</code>
          <CopyButton text={url} label="Copy the URL" />
          <button
            type="button"
            onClick={send}
            disabled={response.state === "loading"}
            className="inline-flex items-center gap-2 rounded-md bg-ink px-3 py-1.5 text-sm font-medium text-paper transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {response.state === "loading" && <LoaderCircle className="size-4 animate-spin" aria-hidden />}
            Send request
          </button>
        </div>

        <ResponsePanel response={response} url={url} />

        <Snippets url={url} />
      </div>
    </div>
  );
}

function ResponsePanel({ response, url }: { response: Response; url: string }) {
  const stale = response.state !== "idle" && response.url !== url;
  return (
    <div className="mt-4" aria-live="polite">
      {response.state === "idle" || stale ? (
        <p className="rounded-md border border-dashed border-rule px-4 py-6 text-sm text-ink-muted">
          Send the request to see the live response for this date.
        </p>
      ) : response.state === "loading" ? (
        <p className="rounded-md border border-rule px-4 py-6 text-sm text-ink-muted">Waiting for the response…</p>
      ) : response.state === "failed" ? (
        <p className="rounded-md border border-rule px-4 py-6 text-sm">{response.message}</p>
      ) : (
        <div>
          <p className="mb-2 text-sm text-ink-muted">
            <span className={cn("font-medium", response.status === 200 ? "text-ink" : "text-marigold")}>
              {response.status === 200 ? "200 OK" : response.status}
            </span>{" "}
            in {response.ms} ms
          </p>
          <JsonView text={response.body} />
        </div>
      )}
    </div>
  );
}

function Snippets({ url }: { url: string }) {
  const snippets = [
    {
      id: "js",
      label: "JavaScript",
      code: `const res = await fetch("${url}");\nconst data = await res.json();`,
    },
    { id: "curl", label: "curl", code: `curl -s ${url}` },
    {
      id: "python",
      label: "Python",
      code: `import json\nfrom urllib.request import urlopen\n\nwith urlopen("${url}") as res:\n    data = json.load(res)`,
    },
  ];
  return (
    <Tabs.Root defaultValue="js" className="mt-6">
      <Tabs.List className="flex gap-4 border-b border-rule">
        {snippets.map((s) => (
          <Tabs.Tab
            key={s.id}
            value={s.id}
            className="-mb-px border-b-2 border-transparent pb-2 text-sm text-ink-muted outline-offset-2 transition-colors hover:text-ink data-[active]:border-ink data-[active]:text-ink"
          >
            {s.label}
          </Tabs.Tab>
        ))}
      </Tabs.List>
      {snippets.map((s) => (
        <Tabs.Panel key={s.id} value={s.id} className="relative mt-3 outline-offset-2">
          <pre className="overflow-x-auto rounded-md bg-paper p-4 pr-12 font-mono text-[0.8125rem] leading-relaxed">
            <code>{s.code}</code>
          </pre>
          <CopyButton text={s.code} label={`Copy the ${s.label} code`} className="absolute top-2 right-2" />
        </Tabs.Panel>
      ))}
    </Tabs.Root>
  );
}
