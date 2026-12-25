const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (host ? `https://${host}` : "http://localhost:3000");

export const TITLE = "Skink for Mac";
export const DESCRIPTION =
  "Skink is a web browser with an AI built in. Tell it what you want to do. It can compare options and fill out forms. You choose which AI it uses, and when to take over.";
