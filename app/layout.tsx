import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { DESCRIPTION, SITE_URL, TITLE } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: "/",
    siteName: "Skink",
    type: "website",
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#eaeedd",
  colorScheme: "light",
};

// Vercel Web Analytics: counts visits, with no cookies. Vercel serves the script
// itself, and only on the live site, so tests and previews aren't counted.
const COUNT_VISITS = process.env.VERCEL_ENV === "production";

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        {children}
        {COUNT_VISITS && <script defer src="/_vercel/insights/script.js" />}
      </body>
    </html>
  );
}
