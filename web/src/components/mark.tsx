import { useId } from "react";

/**
 * A wall calendar holding the sun and a crescent moon. A tithi is how far the
 * moon has moved from the sun, so the mark shows what a patro is reckoned from.
 */
export function Mark({ className }: { className?: string }) {
  const mask = useId();
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <defs>
        <mask id={mask}>
          <rect width="32" height="32" fill="#fff" />
          <circle cx="22.6" cy="15" r="6" fill="#000" />
        </mask>
      </defs>
      <rect y="3" width="32" height="29" rx="8" fill="#1e5a3c" stroke="#fff" strokeOpacity={0.16} />
      <rect x="8.5" y="0.5" width="3.4" height="7" rx="1.7" fill="#f5a300" />
      <rect x="20.1" y="0.5" width="3.4" height="7" rx="1.7" fill="#f5a300" />
      <circle cx="13" cy="19.5" r="6.6" fill="#f5a300" />
      <circle cx="19.2" cy="17.6" r="6.8" fill="#fff" mask={`url(#${mask})`} />
    </svg>
  );
}
