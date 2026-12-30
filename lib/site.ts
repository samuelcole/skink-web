const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (host ? `https://${host}` : "http://localhost:3000");

export const TITLE = "Skink — a web browser that can act for you";
export const DESCRIPTION =
  "Skink is your user agent: a web browser that can act for you on websites. Tell it what you want to do. It can compare options and fill out forms. You choose which AI it uses, and when to take over.";
