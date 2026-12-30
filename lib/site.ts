const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (host ? `https://${host}` : "http://localhost:3000");

export const TITLE = "Skink — your user agent for the web";
export const DESCRIPTION =
  "Skink is a user agent you bring with you on the web. It helps you use the sites you visit. Tell it what you want to do. It can compare options and fill out forms. You choose which AI it uses. You are always in control. It is for you and no one else.";
