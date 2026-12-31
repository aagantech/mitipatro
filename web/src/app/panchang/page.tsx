import type { Metadata } from "next";
import Link from "next/link";
import { PageIntro } from "@/components/page-intro";
import { PanchangPage } from "@/features/panchang/panchang-page";

export const metadata: Metadata = {
  title: "Panchang and muhurta for any day",
  description:
    "Tithi, nakshatra, yoga and karana with their end times, sunrise and sunset, Rahu Kaal and Abhijit muhurta, worked out for Kathmandu.",
};

export default function Page() {
  return (
    <>
      <PageIntro title="Panchang and muhurta">
        The five limbs of the day and the times to use or avoid, calculated from the positions of the sun and moon over
        Kathmandu.{" "}
        <Link href="/about/#panchang" className="text-ink underline underline-offset-4 hover:text-primary">
          How it&apos;s worked out
        </Link>
      </PageIntro>
      <PanchangPage />
      <p className="mt-10 max-w-2xl text-sm text-ink-muted">
        Saait for weddings, bratabandha and griha pravesh are chosen by astrologers from the panchang and a
        family&apos;s details, so they aren&apos;t listed here. Times are for Kathmandu; elsewhere in Nepal sunrise can
        differ by up to about 20 minutes.
      </p>
    </>
  );
}
