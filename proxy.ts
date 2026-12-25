import { type NextRequest, NextResponse } from "next/server";

const dev = process.env.NODE_ENV === "development";
// A build for checks, which stand in for the computer on this device.
const checks = process.env.NEXT_PUBLIC_PHONE_CHECKS === "1";

/** The phone page shows someone's tasks, so it runs only the scripts it came
 * with, and can connect only to computers in a Tailscale network. Once it knows
 * which, it keeps itself to that one: keepTo in lib/phone/link.ts. */
export function proxy(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID());
  const policy = [
    "default-src 'none'",
    `script-src 'nonce-${nonce}' 'strict-dynamic'${dev ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self'",
    "font-src 'self'",
    `connect-src 'self' https://*.ts.net:*${checks ? " http://127.0.0.1:*" : ""}${dev ? " ws:" : ""}`,
    "base-uri 'none'",
    "form-action 'none'",
    "frame-ancestors 'none'",
  ].join("; ");
  // The page takes the number from here for its own scripts.
  const headers = new Headers(request.headers);
  headers.set("Content-Security-Policy", policy);
  const response = NextResponse.next({ request: { headers } });
  response.headers.set("Content-Security-Policy", policy);
  response.headers.set("Referrer-Policy", "no-referrer");
  return response;
}

export const config = { matcher: "/phone" };
