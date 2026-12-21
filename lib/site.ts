const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (host ? `https://${host}` : "http://localhost:3000");

export const TITLE = "Skink for Mac";
export const DESCRIPTION =
  "Tell Skink what you want to do on the web. It can compare options and fill out forms. You choose what to share and when to take over.";
