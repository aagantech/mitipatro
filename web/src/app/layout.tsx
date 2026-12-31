import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Mukta } from "next/font/google";
import { Toaster } from "@/components/ui/sonner";
import "./globals.css";

const geistSans = Geist({ variable: "--font-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const mukta = Mukta({ variable: "--font-mukta", subsets: ["devanagari", "latin"], weight: ["400", "500", "600", "700"] });

const title = "mitipatro — Nepali date converter, calendar and free API";
const description =
  "Convert dates between Bikram Sambat (BS) and AD, see today's Nepali date and the Nepali calendar, and use a free Nepali calendar API with no key or limits.";

export const metadata: Metadata = {
  title,
  description,
  applicationName: "mitipatro",
  keywords: [
    "nepali date converter",
    "bs to ad",
    "ad to bs",
    "nepali calendar",
    "nepali patro",
    "aajako miti",
    "bikram sambat",
    "nepali calendar api",
    "nepali date api",
    "2083",
  ],
  openGraph: { title, description, type: "website" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fbfaf8" },
    { media: "(prefers-color-scheme: dark)", color: "#151211" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} ${mukta.variable} antialiased`}>
      <body className="min-h-dvh">
        {children}
        <Toaster position="top-center" richColors closeButton />
      </body>
    </html>
  );
}
