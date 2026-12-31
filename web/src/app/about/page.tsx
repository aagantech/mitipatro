import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";
import { REPO } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "How the dates are worked out",
  description:
    "Where mitipatro's Bikram Sambat month lengths come from, how they were checked, and how the panchang is calculated.",
};

export default function Page() {
  return (
    <>
      <PageIntro title="How the dates are worked out">
        Everything on this site comes from one table of month lengths and from the positions of the sun and moon. Both
        are open for anyone to check.
      </PageIntro>

      <div className="max-w-2xl space-y-14 text-[1.0625rem] leading-relaxed">
        <section aria-labelledby="months">
          <h2 id="months" className="text-2xl font-semibold tracking-tight">
            Bikram Sambat months
          </h2>
          <div className="mt-3 space-y-4 text-ink-muted">
            <p>
              Bikram Sambat has no formula. A calendar committee fixes how many days each month has, between 29 and 32,
              and the dates are published ahead of time. Converting a date is a lookup in that table.
            </p>
            <p>
              mitipatro uses the month lengths that at least two of three independent published tables agree on. That
              covers BS 2000 to 2090, which is AD 1943 to 2034. Years the sources disagree on are left out rather than
              guessed.
            </p>
            <p>
              The tests check known dates such as Republic Day (28 May 2008) and Constitution Day (20 September 2015),
              and convert all 33,238 days there and back in both Python and TypeScript.
            </p>
          </div>
        </section>

        <section aria-labelledby="holidays">
          <h2 id="holidays" className="text-2xl font-semibold tracking-tight">
            Holidays
          </h2>
          <div className="mt-3 space-y-4 text-ink-muted">
            <p>
              Saturdays and the national days that fall on a fixed BS date are marked, each from the year it was first
              observed: New Year, Loktantra Diwas, Republic Day, Constitution Day, Prithvi Jayanti, Maghe Sankranti,
              Martyrs&apos; Day and Prajatantra Diwas.
            </p>
            <p>
              Festivals that follow the moon, such as Dashain, Tihar and Buddha Jayanti, aren&apos;t marked yet. Their
              dates depend on rules for leap months that the government sets each year, and a wrong holiday is worse
              than a missing one. The tithi shown on every day tells you where they fall.
            </p>
          </div>
        </section>

        <section aria-labelledby="panchang" className="scroll-mt-20">
          <h2 id="panchang" className="text-2xl font-semibold tracking-tight">
            Panchang and muhurta
          </h2>
          <div className="mt-3 space-y-4 text-ink-muted">
            <p>
              The panchang is calculated in your browser with{" "}
              <a
                href="https://github.com/cosinekitty/astronomy"
                className="text-ink underline underline-offset-4 hover:text-primary"
              >
                Astronomy Engine
              </a>
              , an open-source library that gives the sun&apos;s and moon&apos;s positions to within an arcminute.
              Sidereal positions use the Lahiri ayanamsa, as Nepal&apos;s calendar committee does.
            </p>
            <ul className="list-disc space-y-2 pl-5 marker:text-rule-strong">
              <li>A tithi is each 12° the moon gains on the sun; a karana is half of one.</li>
              <li>
                The nakshatra is the moon&apos;s sidereal longitude in 27 parts; the yoga is the sun&apos;s and the
                moon&apos;s added together.
              </li>
              <li>The limbs in force at sunrise in Kathmandu name the day.</li>
              <li>
                Rahu Kaal, Yamaganda and Gulika are fixed eighths of the daytime that depend on the weekday. Abhijit is
                the eighth of fifteen parts of the day; Brahma muhurta is the second-to-last of fifteen parts of the
                night.
              </li>
            </ul>
            <p>
              Tests check the tithi on the days Nepal observed Ghatasthapana, Vijaya Dashami, Laxmi Puja and Buddha
              Jayanti, and that Purnima ends within three minutes of the astronomical full moon. Printed patros may
              still differ by a few minutes, since each uses its own method and location.
            </p>
          </div>
        </section>

        <section aria-labelledby="wrong">
          <h2 id="wrong" className="text-2xl font-semibold tracking-tight">
            Found something wrong?
          </h2>
          <p className="mt-3 text-ink-muted">
            <a href={`${REPO}/issues`} className="text-ink underline underline-offset-4 hover:text-primary">
              Open an issue
            </a>{" "}
            with the date and your source. The table, the code and the tests are all{" "}
            <a href={REPO} className="text-ink underline underline-offset-4 hover:text-primary">
              on GitHub
            </a>
            .
          </p>
        </section>
      </div>
    </>
  );
}
