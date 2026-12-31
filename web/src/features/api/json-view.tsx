import { Fragment } from "react";

const MAX_LINES = 80;

// Keys, strings, numbers and literals, in the order JSON.stringify writes them.
const TOKEN = /("(?:[^"\\]|\\.)*")(\s*:)?|(-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)|\b(true|false|null)\b/g;

/** Pretty-printed JSON with quiet colouring, cut short when it is very long. */
export function JsonView({ text }: { text: string }) {
  let pretty: string;
  try {
    pretty = JSON.stringify(JSON.parse(text), null, 2);
  } catch {
    pretty = text;
  }
  const lines = pretty.split("\n");
  const shown = lines.slice(0, MAX_LINES).join("\n");

  return (
    <pre className="max-h-[26rem] overflow-auto rounded-md bg-paper p-4 font-mono text-[0.8125rem] leading-relaxed">
      <code>{highlight(shown)}</code>
      {lines.length > MAX_LINES && (
        <span className="mt-2 block text-ink-muted">
          {(lines.length - MAX_LINES).toLocaleString("en")} more lines. Open the URL to see them all.
        </span>
      )}
    </pre>
  );
}

function highlight(json: string) {
  const out: React.ReactNode[] = [];
  let last = 0;
  for (const match of json.matchAll(TOKEN)) {
    const [whole, string, colon, number, literal] = match;
    out.push(json.slice(last, match.index));
    if (string && colon) {
      out.push(
        <Fragment key={match.index}>
          <span className="text-ink">{string}</span>
          {colon}
        </Fragment>,
      );
    } else if (string) {
      out.push(
        <span key={match.index} className="text-primary">
          {string}
        </span>,
      );
    } else {
      out.push(
        <span key={match.index} className="text-marigold">
          {number ?? literal}
        </span>,
      );
    }
    last = match.index + whole.length;
  }
  out.push(json.slice(last));
  return out;
}
