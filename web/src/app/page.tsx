import { PageIntro } from "@/components/page-intro";
import { ConverterPage } from "@/features/converter/converter-page";

export default function Page() {
  return (
    <>
      <PageIntro title="Nepali and English dates, lined up day by day">
        Change any part of either date, or drag the scale to move through time. Bikram Sambat months run 29 to 32 days
        and start partway through English ones; the scale shows exactly where.
      </PageIntro>
      <ConverterPage />
    </>
  );
}
