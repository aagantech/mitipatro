export function Logo({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      <rect width="64" height="64" rx="14" className="fill-primary" />
      <rect x="14" y="16" width="36" height="34" rx="6" fill="#fff" />
      <rect x="14" y="16" width="36" height="10" rx="5" fill="#ffd9dd" />
      <rect x="21" y="11" width="4" height="10" rx="2" fill="#fff" />
      <rect x="39" y="11" width="4" height="10" rx="2" fill="#fff" />
      <circle cx="32" cy="38" r="6" className="fill-primary" />
    </svg>
  );
}
