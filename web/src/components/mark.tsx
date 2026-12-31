/** Two offset scales and a cursor: the two calendars, lined up. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden className={className}>
      <rect width="32" height="32" rx="7" className="fill-ink" />
      <g strokeWidth="1.6" strokeLinecap="round" className="stroke-paper">
        <path d="M7 7v5M11 7v3M15 7v3M19 7v3M23 7v5M27 7v3" />
        <path d="M5 25v-5M9 25v-3M13 25v-3M17 25v-3M21 25v-5M25 25v-3" />
      </g>
      <path d="M16 4v24" strokeWidth="2" strokeLinecap="round" className="stroke-cobalt" />
    </svg>
  );
}
