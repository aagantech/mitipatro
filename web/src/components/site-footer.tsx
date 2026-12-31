import Link from "next/link";

export const REPO = "https://github.com/aagantech/mitipatro";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-rule">
      <div className="mx-auto flex max-w-[84rem] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-6 text-sm text-ink-muted sm:px-6">
        <p>
          Open source under the MIT license, by{" "}
          <a href="https://github.com/aagantech" className="text-ink hover:text-brand">
            Aagan Tech
          </a>
          .
        </p>
        <div className="flex gap-5">
          <Link href="/about/" className="hover:text-ink">
            How dates are worked out
          </Link>
          <a href={REPO} className="hover:text-ink">
            Source on GitHub
          </a>
        </div>
      </div>
    </footer>
  );
}
