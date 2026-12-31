import type { Metadata } from "next";
import { PageIntro } from "@/components/page-intro";
import { CalendarPage } from "@/features/calendar/calendar-page";

export const metadata: Metadata = {
  title: "Nepali calendar with holidays and tithis",
  description:
    "Every Bikram Sambat month from 2000 to 2090 with its AD dates, public holidays and the tithi of each day.",
};

export default function Page() {
  return (
    <>
      <PageIntro title="Nepali calendar">
        Each Bikram Sambat month with its English dates, the tithi of every day and the public holidays in red. Pick a
        day to see its panchang.
      </PageIntro>
      <CalendarPage />
    </>
  );
}
