import { CopyButton } from "./copy-button";

export function CodeBlock({ children, label }: { children: string; label: string }) {
  return (
    <div className="relative mt-4">
      <pre className="overflow-x-auto rounded-md border border-rule bg-surface p-4 pr-12 font-mono text-[0.8125rem] leading-relaxed">
        <code>{children}</code>
      </pre>
      <CopyButton text={children.replace(/^\$ /gm, "")} label={label} className="absolute top-2 right-2" />
    </div>
  );
}
