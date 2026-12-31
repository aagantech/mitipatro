import { HomePage } from "@/features/home/home-page";

/** Today and the calendar first: what most visitors come for. */
export default function Page() {
  return (
    <>
      <h1 className="sr-only">Nepali calendar, today&apos;s date and panchang</h1>
      <div className="pt-6 pb-16 sm:pt-8">
        <HomePage />
      </div>
    </>
  );
}
