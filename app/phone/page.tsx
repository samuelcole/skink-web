import type { Metadata, Viewport } from "next";
import { connection } from "next/server";
import { PhoneApp } from "@/components/phone/phone-app";
import "./phone.css";

export const metadata: Metadata = {
  title: "Skink",
  description: "Your tasks, from Skink on your computer.",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
  openGraph: null,
  twitter: null,
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#e8eae4" },
    { media: "(prefers-color-scheme: dark)", color: "#1f2724" },
  ],
  colorScheme: "light dark",
  interactiveWidget: "resizes-content",
};

/** The page is empty as it comes from here. What it shows is between the phone
 * and the computer: this site never gets it. */
export default async function Phone() {
  await connection(); // its scripts carry a number made for each visit: proxy.ts
  return <PhoneApp />;
}
