import { CalendarPage } from "@/features/calendar/calendar-page";

/** The calendar is what most visitors come for, so the site opens on it. */
export default function Page() {
  return (
    <>
      <h1 className="sr-only">Nepali calendar</h1>
      <div className="pt-8 sm:pt-10">
        <CalendarPage />
      </div>
    </>
  );
}
